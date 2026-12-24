# JStar

Unofficial, light Hotstar player for Android TV (Android 5.0 and up). It shows Hotstar's own website in a WebView, made to work with a TV remote.

- The player opens in a fresh process with nothing else in memory
- Ad and tracker hosts blocked, no autoplay, few animations, Skip buttons pressed for you
- Leaving the app closes it

Paid titles need your own Hotstar subscription.

## Build

Needs JDK 17, the Android SDK and Gradle 8.14.3, plus `jstar-release.jks` (alias `jstar`) and its password in `jstar-release.pass`, both in this folder. They are not in git.

```
app/build.sh release                 # build
app/build.sh release <adb-serial>    # build, install and open
app/build.sh debug <adb-serial>      # same key, can be inspected
```

`art/logo.swift` draws the banner and icon. `profile/` has the memory and remote-key test tools.
