<p align="center"><img src="app/src/main/res/drawable-xhdpi/banner.png" width="420" alt="JStar, unofficial Hotstar player"></p>

# JStar

A light, unofficial Hotstar player for Android TV. Made for TVs with little memory, where the official app can close when a film starts.

JStar shows Hotstar's own website in a WebView and makes it work with a TV remote. The APK is about 230 KB.

> Not connected to JioHotstar. Paid titles need your own subscription. Read the [disclaimer](DISCLAIMER.md) first.

## Why

Many Android TVs have only 2 GB of memory, and Android itself takes most of it. The TV this began with, a 2 GB Sony, has 400 to 500 MB free. The official Hotstar app closes there when a film starts.

We measured the official app on a second TV. Starting an episode took **about 520 MB** on top of the launcher, which is more than that Sony has left. JStar took **330 to 415 MB** for the same episode.

| Whole TV, same free episode | Used memory | Added by the app | Video and graphics buffers |
|---|---|---|---|
| Launcher only | 1910 MB | | 157 MB |
| **JStar playing** | 2240 to 2324 MB | **330 to 414 MB** | 260 MB |
| Official app playing | 2422 to 2439 MB | **512 to 529 MB** | 491 MB |

What JStar does about it:

| Problem | JStar |
|---|---|
| Trailers play while you browse | Nothing plays until you open a title |
| Browsing leaves 100 MB or more behind, and the film would play on top of it | The film gets a new process with only the player in it |
| Animations and large pictures | Nearly no animation, smaller pictures |
| Apps stay in memory after you leave | JStar closes completely |

**Dolby can break playback too.** On the same TCL TV, a film with Dolby 5.1 in the official app stopped to buffer about every second. The log showed the sound failing, not the network: the TV's Dolby output kept refusing data (`AudioTrack write failed: -6`) and the app rebuilt it each time. The same film played fine with normal audio. JStar only gets stereo sound, so it never uses that path.

**What we don't know yet:** low memory is our best explanation for the Sony crash, but we have no crash log from it, and JStar has not run on it yet. The numbers are from one 2.4 GB TCL TV with Android 14 and a few readings, so expect others on yours.

## What it does

- **Clean player:** the film opens in a new process, with the browsing pages gone from memory
- **Works with a remote:** rows, pop-ups, side menu and player, no mouse pointer
- **Quiet:** no trailers playing in the background, few animations, smaller pictures
- **Fewer ads:** known ad and tracker hosts are blocked. Ads built into the stream still play
- **Clearer voices:** dialogue boost is always on in the player (Android 9 and newer)
- **Skip buttons** are pressed for you
- **Closes when you leave:** nothing stays in memory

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
| Login and paid titles | Work (Android 14) |
| Dialogue boost | Runs on the test TV. How much it helps depends on the TV's speakers |
| Skip buttons | Not tested yet |
| Android 5 to 13 | Should install, not tested. Hotstar's site may refuse an old WebView |

## More

- [User guide](docs/GUIDE.md)
- [Contributing and building](CONTRIBUTING.md)
- [Disclaimer](DISCLAIMER.md)
- [MIT License](LICENSE)
