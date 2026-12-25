package me.champdev.jstar;

import static android.os.Build.VERSION.SDK_INT;

import android.app.Activity;
import android.media.audiofx.DynamicsProcessing;
import android.net.Uri;
import android.os.Bundle;
import android.view.InputDevice;
import android.view.KeyCharacterMap;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.webkit.UserAgentMetadata;
import androidx.webkit.WebSettingsCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Collections;

public final class MainActivity extends Activity {
    static final String HOME = "https://www.hotstar.com/in/home";
    FrameLayout root;
    WebView web;
    View full;
    WebChromeClient.CustomViewCallback fullDone;
    long diedAt;
    boolean away;                // another app or screen covers this one
    boolean player;              // the open page is the player, alone in its own process
    String last = HOME, from = HOME, next;
    Object boost;                // DynamicsProcessing; plain Object because Android 5 to 8 do not have the class

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root = new FrameLayout(this);
        if (phone()) root.setFitsSystemWindows(true);   // above the gesture bar
        setContentView(root);
        open(HOME);
    }

    static boolean hotstar(Uri u) {
        String h = String.valueOf(u.getHost());
        return "https".equals(u.getScheme()) && (h.equals("hotstar.com") || h.endsWith(".hotstar.com"));
    }

    static boolean watch(String url) {
        return String.valueOf(Uri.parse(url).getPath()).matches(".*/watch/?");
    }

    /**
     * Browsing leaves 100+ MB behind in the page's process, and a movie would play on top of that. So the player starts in
     * a new process with only its own page, and browsing starts in a new one after it. The old process is ended first.
     */
    void swap(String url) {
        next = url;
        CookieManager.getInstance().flush();
        WebView old = web;
        web = null;
        leaveFull();
        root.removeView(old);
        // Before Android 10 a process cannot be ended by hand: closing its only page has to do
        boolean ended = SDK_INT >= 29 && old.getWebViewRenderProcess() != null && old.getWebViewRenderProcess().terminate();
        if (!ended) { old.destroy(); openNext(); }   // else onRenderProcessGone goes on
    }

    void openNext() {
        String url = next;
        next = null;
        if (url == null || isFinishing()) return;
        if (away) last = url; else open(url);   // onStart opens it
    }

    /**
     * Dialogue boost while the player is open: evens out quiet and loud parts and lifts the range voices are in.
     * Not done in the page: Chromium does not correct for Web Audio's delay, voices came 0.4 s late on a TCL TV.
     * ponytail: works on the TV's whole sound output and has one preset; WebView does not tell its own audio session
     */
    void boost(boolean on) {
        if (SDK_INT < 28 || on == (boost != null)) return;
        if (!on) { ((DynamicsProcessing) boost).release(); boost = null; return; }
        try {
            DynamicsProcessing.Config c = new DynamicsProcessing.Config.Builder(DynamicsProcessing.VARIANT_FAVOR_FREQUENCY_RESOLUTION,
                2, true, 4, false, 0, false, 0, true).build();
            float[][] bands = {{300, 0}, {1000, 1.25f}, {4000, 3.5f}, {20000, 1}};   // up to this Hz, dB
            for (int i = 0; i < bands.length; i++) c.setPreEqBandAllChannelsTo(i, new DynamicsProcessing.EqBand(true, bands[i][0], bands[i][1]));
            // The limiter does the evening out: only it treats left and right as one. Quiet talk gains 9 dB, the loudest parts lose 5
            c.setLimiterAllChannelsTo(new DynamicsProcessing.Limiter(true, true, 0, 5, 250, 2.25f, -26, 9));
            DynamicsProcessing d = new DynamicsProcessing(0, 0, c);
            d.setEnabled(true);
            boost = d;
        } catch (RuntimeException e) { android.util.Log.w("JStar", "No dialogue boost on this TV", e); }
    }

    void open(String url) {
        player = watch(url);
        boost(player);
        // The film has a layer of its own; the page over it is only buttons and can do with 16-bit color (7 MB less)
        getWindow().setFormat(player ? android.graphics.PixelFormat.RGB_565 : android.graphics.PixelFormat.OPAQUE);
        if (phone()) {
            setRequestedOrientation(player ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
            root.setSystemUiVisibility(player ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN : 0);
        }
        last = url;
        web = new WebView(this);
        web.setBackgroundColor(0xFF000000);
        if (SDK_INT >= 26) {
            web.setDefaultFocusHighlightEnabled(false);
            web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        }
        web.setVerticalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);   // page.js decides what may play
        // Hotstar's phone site only says "Download the App", even after login. Phones get the desktop site too, touch.js fits it
        chrome(s);
        String js = asset("page.js") + asset(phone() ? "touch.js" : "nav.js");
        boolean early = WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT);
        if (early) WebViewCompat.addDocumentStartJavaScript(web, js, Collections.singleton("https://www.hotstar.com"));

        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                // Seek-bar preview pictures: one file per title, 13 MB for a 3 hour episode, kept in memory to the end
                if (String.valueOf(r.getUrl().getPath()).endsWith(".bif"))
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                        Collections.singletonMap("Access-Control-Allow-Origin", "https://www.hotstar.com"), new ByteArrayInputStream(new byte[0]));
                return !r.isForMainFrame() && Ads.blocked(r.getUrl().getHost())
                    ? new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0])) : null;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return r.isForMainFrame() && !hotstar(r.getUrl());   // ads and outside links go nowhere
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !hotstar(Uri.parse(u)); }   // Android 5 and 6
            @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap icon) {
                if (!early && hotstar(Uri.parse(u))) v.evaluateJavascript(js, null);
            }
            // Also told when the site changes page by script
            @Override public void doUpdateVisitedHistory(WebView v, String url, boolean reload) {
                if (v != web || !hotstar(Uri.parse(url))) return;
                if (watch(url) == player) { last = url; return; }
                if (!player) { from = last; root.post(() -> { if (v == web) swap(url); }); return; }
                // A player page opened directly passes through "home" for an instant to have something under it: not leaving
                root.postDelayed(() -> { if (v == web && v.getUrl() != null && !watch(v.getUrl())) swap(v.getUrl()); }, 800);
            }
            // The page process is what a TV short of memory kills: reopen the same page instead of crashing
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                if (v != web) { v.destroy(); openNext(); return true; }   // ended by swap()
                String at = v.getUrl();
                if (away) { close(); if (at != null) last = at; return true; }   // Android needed the memory: onStart opens it again
                boolean again = android.os.SystemClock.uptimeMillis() - diedAt < 15000;
                diedAt = android.os.SystemClock.uptimeMillis();
                close();
                if (again) finish(); else open(at == null ? HOME : at);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            // Instead of Android's grey play picture while a film loads
            @Override public android.graphics.Bitmap getDefaultVideoPoster() {
                return android.graphics.Bitmap.createBitmap(1, 1, android.graphics.Bitmap.Config.ARGB_8888);
            }
            @Override public void onPermissionRequest(PermissionRequest r) {
                String drm = PermissionRequest.RESOURCE_PROTECTED_MEDIA_ID;
                if (hotstar(r.getOrigin()) && Arrays.asList(r.getResources()).contains(drm)) r.grant(new String[]{drm});
                else r.deny();
            }
            @Override public void onShowCustomView(View v, CustomViewCallback done) {
                if (full != null) { done.onCustomViewHidden(); return; }
                full = v; fullDone = done;
                root.addView(v, new FrameLayout.LayoutParams(-1, -1));
                web.setVisibility(View.INVISIBLE);
                v.requestFocus();
            }
            @Override public void onHideCustomView() { leaveFull(); }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.requestFocus();
        web.loadUrl(url);
        // Once the movie runs, have Chromium drop what only loading it needed (about 10 MB)
        WebView mine = web;
        if (player) root.postDelayed(() -> { if (web == mine) getApplication().onTrimMemory(TRIM_MEMORY_RUNNING_CRITICAL); }, 12000);
    }

    boolean phone() {
        android.content.res.Configuration c = getResources().getConfiguration();
        return c.smallestScreenWidthDp < 600 && (c.uiMode & android.content.res.Configuration.UI_MODE_TYPE_MASK) != android.content.res.Configuration.UI_MODE_TYPE_TELEVISION;
    }

    /** Names itself desktop Chrome in the user agent and client hints. WebView still sends the app's name as X-Requested-With. */
    static void chrome(WebSettings s) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("Chrome/((\\d+)[.\\d]*)").matcher(s.getUserAgentString());
        if (!m.find()) return;
        String full = m.group(1), major = m.group(2);   // the engine's own version, so it stays true after WebView updates
        s.setUserAgentString("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" + major + ".0.0.0 Safari/537.36");
        if (WebViewFeature.isFeatureSupported(WebViewFeature.USER_AGENT_METADATA))
            WebSettingsCompat.setUserAgentMetadata(s, new UserAgentMetadata.Builder()
                .setBrandVersionList(Arrays.asList(brand("Google Chrome", major, full), brand("Chromium", major, full), brand("Not_A Brand", "24", "24.0.0.0")))
                .setFullVersion(full).setPlatform("Linux").setPlatformVersion("").setArchitecture("x86").setBitness(64).setModel("").setMobile(false).build());
    }

    static UserAgentMetadata.BrandVersion brand(String name, String major, String full) {
        return new UserAgentMetadata.BrandVersion.Builder().setBrand(name).setMajorVersion(major).setFullVersion(full).build();
    }

    String asset(String name) {
        try (java.io.InputStream in = getAssets().open(name)) {
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return out.toString(StandardCharsets.UTF_8.name()) + "\n;\n";
        } catch (IOException e) { throw new IllegalStateException(e); }
    }

    void leaveFull() {
        if (full == null) return;
        root.removeView(full);
        full = null;
        if (web != null) { web.setVisibility(View.VISIBLE); web.requestFocus(); }
        fullDone.onCustomViewHidden();
    }

    void close() {
        boost(false);
        leaveFull();
        if (web == null) return;
        root.removeView(web);
        web.destroy();
        web = null;
    }

    /**
     * Many TV remotes also register as a joystick. Once a page uses the Gamepad API, as Hotstar's player does, Chromium
     * keeps a joystick's arrows for that and the page gets no key. So arrows are passed on as a plain keyboard's.
     */
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        if (k >= KeyEvent.KEYCODE_DPAD_UP && k <= KeyEvent.KEYCODE_DPAD_RIGHT)
            e = new KeyEvent(e.getDownTime(), e.getEventTime(), e.getAction(), k, e.getRepeatCount(), e.getMetaState(),
                KeyCharacterMap.VIRTUAL_KEYBOARD, 0, e.getFlags(), InputDevice.SOURCE_KEYBOARD);
        return super.dispatchKeyEvent(e);
    }

    /** Back: full screen, then a pop-up, then the page before, then out. */
    @Override public boolean onKeyUp(int code, KeyEvent e) {
        if (code != KeyEvent.KEYCODE_BACK || e.isCanceled()) return super.onKeyUp(code, e);
        if (full != null) leaveFull();
        else if (web == null) return true;   // between two pages
        else web.evaluateJavascript("!!(window.__fpBack&&__fpBack())", closed -> {
            if ("true".equals(closed) || web == null) return;
            if (player) swap(from); else if (web.canGoBack()) web.goBack(); else finish();
        });
        return true;
    }

    /** Leaving the app pauses it: nothing plays on, and Android may take the page's memory when another app needs it. */
    @Override protected void onStop() {
        super.onStop();
        away = true;
        boost(false);
        CookieManager.getInstance().flush();
        if (web == null) return;
        web.evaluateJavascript("document.querySelectorAll('video,audio').forEach(v => v.pause())", null);
        web.onPause();
    }

    @Override protected void onStart() {
        super.onStart();
        away = false;
        if (web != null) { web.onResume(); boost(player); }
        else if (next == null) open(last);
        root.postDelayed(() -> Updater.check(this), 3000);   // after the page's own rush
    }

    @Override protected void onDestroy() { close(); super.onDestroy(); }
}
