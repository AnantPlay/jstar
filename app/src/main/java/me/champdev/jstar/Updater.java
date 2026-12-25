package me.champdev.jstar;

import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;
import android.widget.Toast;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** When the app is opened, every 6 hours at most: asks GitHub for the newest release and offers to install it. Android refuses an APK signed with another key. */
final class Updater {
    static final String RELEASES = "https://github.com/AnantPlay/jstar/releases/", ACTION = "me.champdev.jstar.INSTALLED";
    static final long DAY = 24 * 60 * 60 * 1000L;
    static long checked;

    static void check(MainActivity a) {
        long now = System.currentTimeMillis();
        if (a.away || Math.abs(now - checked) < DAY / 4) return;
        checked = now;
        new Thread(() -> {
            try {
                String mine = a.getPackageManager().getPackageInfo(a.getPackageName(), 0).versionName, v = latest();
                if (v == null || !newer(v, mine)) return;
                SharedPreferences p = a.getSharedPreferences("update", 0);
                if (v.equals(p.getString("later", null)) && System.currentTimeMillis() - p.getLong("at", 0) < DAY) return;
                a.runOnUiThread(() -> ask(a, v, mine));
            } catch (Exception e) { Log.w("JStar", "Update check failed", e); }
        }).start();
    }

    /** The "latest" page forwards to .../tag/v1.3: its address is all we need. */
    static String latest() throws IOException {
        String at = RELEASES + "latest";
        for (int i = 0; i < 3 && at != null; i++) {   // a moved repository answers with its new address first
            HttpURLConnection c = open(at);
            c.setInstanceFollowRedirects(false);
            at = c.getHeaderField("Location");
            c.disconnect();
            if (at != null && at.matches(".*/tag/v\\d+(\\.\\d+)*")) return at.substring(at.lastIndexOf("/v") + 2);
        }
        return null;
    }

    static boolean newer(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int m = i < x.length ? Integer.parseInt(x[i]) : 0, n = i < y.length ? Integer.parseInt(y[i]) : 0;
            if (m != n) return m > n;
        }
        return false;
    }

    static HttpURLConnection open(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(20000);
        c.setRequestProperty("User-Agent", "JStar");   // the default one names the TV's model
        return c;
    }

    static void ask(MainActivity a, String v, String mine) {
        if (a.isFinishing() || a.player || a.away) { checked = 0; return; }   // ask next time
        AlertDialog d = new AlertDialog.Builder(a, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle("JStar " + v + " is available").setMessage("You have " + mine + ". Your login stays.")
            .setPositiveButton("Download and install", (x, w) -> new Thread(() -> install(a.getApplicationContext(), v)).start())
            .setNegativeButton("Later", (x, w) -> x.cancel())
            .setOnCancelListener(x -> a.getSharedPreferences("update", 0).edit().putString("later", v).putLong("at", System.currentTimeMillis()).apply())
            .show();
        d.getButton(AlertDialog.BUTTON_POSITIVE).requestFocus();
    }

    static void install(Context c, String v) {
        say(c, "Downloading JStar " + v);
        try {
            HttpURLConnection h = open(RELEASES + "download/v" + v + "/JStar-" + v + ".apk");
            if (h.getResponseCode() != 200) throw new IOException("GitHub answered " + h.getResponseCode());
            PackageInstaller pi = c.getPackageManager().getPackageInstaller();
            PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            sp.setAppPackageName(c.getPackageName());
            try (PackageInstaller.Session s = pi.openSession(pi.createSession(sp))) {
                try (InputStream in = h.getInputStream(); OutputStream out = s.openWrite("jstar", 0, -1)) {
                    byte[] b = new byte[16384];
                    for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                    s.fsync(out);
                }
                listen(c);
                int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                s.commit(PendingIntent.getBroadcast(c, 0, new Intent(ACTION).setPackage(c.getPackageName()), flags).getIntentSender());
            }
        } catch (Exception e) {
            Log.w("JStar", "Update failed", e);
            say(c, "Update failed: " + e.getMessage());
        }
    }

    /** Android answers first with its own "install this?" screen to show, then with the result. */
    static void listen(Context c) {
        BroadcastReceiver r = new BroadcastReceiver() {
            @Override public void onReceive(Context x, Intent i) {
                int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Intent confirm = i.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (confirm != null) c.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                    return;
                }
                c.unregisterReceiver(this);
                if (st != PackageInstaller.STATUS_SUCCESS && st != PackageInstaller.STATUS_FAILURE_ABORTED)
                    say(c, "Update failed: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
            }
        };
        IntentFilter f = new IntentFilter(ACTION);
        if (Build.VERSION.SDK_INT >= 33) c.registerReceiver(r, f, Context.RECEIVER_NOT_EXPORTED); else c.registerReceiver(r, f);
    }

    static void say(Context c, String text) {
        new android.os.Handler(android.os.Looper.getMainLooper()).post(() -> Toast.makeText(c, text, Toast.LENGTH_LONG).show());
    }
}
