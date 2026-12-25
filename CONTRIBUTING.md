# Contributing

Bug reports and small pull requests are welcome.

## Report a bug

Open an issue with:

- TV model, Android version and Android System WebView version
- JStar version
- The page you were on and the buttons you pressed, in order
- What you expected and what happened

Check screenshots and logs for your phone number, email or profile name before posting. For a security problem, use **Report a vulnerability** in the Security tab, not a public issue.

## Build

You need JDK 17 or newer and the Android SDK (platform 35). Set `ANDROID_HOME`, or put `sdk.dir=...` in `app/local.properties`.

```
cd app
./gradlew assembleRelease
```

The APK is `app/build/outputs/apk/release/jstar-release.apk`. A fresh clone signs it with Android's debug key, which is fine for your own TV.

On macOS or Linux with zsh, `app/build.sh release <adb-serial>` also installs and opens it.

**Your own key (optional):** put `jstar-release.jks` (alias `jstar`) and `jstar-release.pass` in the top folder. Git ignores both. Never commit a key.

## Where things are

| File | Does |
|---|---|
| `app/src/main/java/.../MainActivity.java` | WebView, the switch to a clean player, Back, DRM permission |
| `app/src/main/java/.../Ads.java` | Blocked hosts |
| `app/src/main/assets/page.js` | Lighter pages, no autoplay, Skip buttons |
| `app/src/main/assets/nav.js` | Remote control: the highlight and where it goes |
| `app/src/main/assets/touch.js` | Phones, instead of `nav.js`: the layout for small screens and the player by touch |
| `app/src/main/res/drawable-anydpi-v26/` | The icon a phone cuts to its own shape |
| `art/logo.swift` | Draws the banner, the icon for older Android, and round and square logos |
| `profile/` | Memory and remote test tools |

## Test on a TV

Use a debug build, since only that one can be inspected:

```
app/build.sh debug <adb-serial>
adb -s <adb-serial> forward tcp:9333 localabstract:webview_devtools_remote_$(adb -s <adb-serial> shell pidof me.champdev.jstar)
cd profile
TV=<adb-serial> node keys.mjs DPAD_DOWN DPAD_RIGHT DPAD_CENTER   # presses keys, prints where the highlight lands
./tv.sh <adb-serial> 5                                          # memory of the whole TV
```

The page gets a new process when the player opens, so run `adb forward` again after that. Compare memory with `tv.sh`: per-app numbers leave out video and graphics buffers.

## Pull requests

- One change per pull request, and say which TV and Android version you tested on
- Keep it light: no new library if a few lines will do
- Match page elements by `data-testid` or role. Hotstar's class names change with every release
- Not accepted: getting around DRM, subscriptions, logins or region limits, or downloading video

## Release (maintainer)

GitHub builds every push to `main` without the key. The signed APK is made on the maintainer's computer, so the key never leaves it.

1. Raise `versionCode` and `versionName` in `app/build.gradle`, add a section for it to `CHANGELOG.md`, commit and push
2. Test that version on a TV
3. Run `./release.sh --check`, then `./release.sh`

The script uploads a draft, and the `Publish` workflow makes it public as GitHub's bot.
It stops if the tree is not clean, GitHub's build has not passed, or the APK has the wrong key.

By contributing you agree that your work is released under the [MIT License](LICENSE).
