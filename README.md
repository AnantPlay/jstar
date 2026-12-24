<p align="center"><img src="app/src/main/res/drawable-xhdpi/banner.png" width="420" alt="JStar, unofficial Hotstar player"></p>

# JStar

A light, unofficial Hotstar player for Android TV. Made for TVs with little memory, where the official app can close when a film starts.

JStar shows Hotstar's own website in a WebView and makes it work with a TV remote. The APK is about 230 KB.

> Not connected to JioHotstar. Paid titles need your own subscription. Read the [disclaimer](DISCLAIMER.md) first.

## What it does

- **Clean player:** the film opens in a new process, with the browsing pages gone from memory
- **Works with a remote:** rows, pop-ups, side menu and player, no mouse pointer
- **Quiet:** no trailers playing in the background, few animations, smaller pictures
- **Fewer ads:** known ad and tracker hosts are blocked. Ads built into the stream still play
- **Skip buttons** are pressed for you
- **Closes when you leave:** nothing stays in memory

## Memory

Used memory of the whole TV with the same free episode playing, on one 2.4 GB TCL TV with Android 14:

| | Used memory |
|---|---|
| Launcher only | 1910 MB |
| JStar playing | 2240 to 2324 MB |
| Official app playing | 2422 to 2439 MB |

One TV and a few readings, so expect other numbers on yours.

## Install

You need Android TV 5.0 or newer. JStar uses the TV's own WebView, so update **Android System WebView** in the Play Store first.

1. Download the APK from [Releases](https://github.com/champdev-me/jstar/releases). None there yet? [Build it](CONTRIBUTING.md#build)
2. On the TV, turn on USB or network debugging in Developer options
3. Run `adb connect <tv-ip>:5555`, then `adb install <the APK>`

The [user guide](docs/GUIDE.md) covers the remote, login and common problems.

## Status

| | |
|---|---|
| Free episodes and live cricket, without login | Work (Android 14) |
| Login and paid titles | Not tested yet |
| Skip buttons | Not tested yet |
| Android 5 to 13 | Should install, not tested. Hotstar's site may refuse an old WebView |

## More

- [User guide](docs/GUIDE.md)
- [Contributing and building](CONTRIBUTING.md)
- [Disclaimer](DISCLAIMER.md)
- [MIT License](LICENSE)
