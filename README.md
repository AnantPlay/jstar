<p align="center"><img src="app/src/main/res/drawable-xhdpi/banner.png" width="420" alt="JStar, unofficial Hotstar player"></p>

# JStar

A light, unofficial Hotstar player for Android TV and phones. Made for TVs with little memory, where the official app can close when a film starts.

JStar shows Hotstar's own website in a WebView and makes it work with a TV remote, or with touch on a phone. The APK is about 240 KB.

> Not connected to JioHotstar. Paid titles need your own subscription. Read the [disclaimer](DISCLAIMER.md) first.

## Why

The official app struggles on small TVs. This is what we ran into, and what JStar does about it.

| Pain point in the official app | In JStar |
|---|---|
| **Closes when a film starts** on a 2 GB Sony with 400 to 500 MB free | Needs less memory: 330 to 414 MB against 512 to 529 MB |
| **Talking is too quiet**, music and action too loud | Dialogue boost, always on |
| **Dolby 5.1 stopped about every second** on our TCL | Uses stereo sound, so it never touches the TV's Dolby output |
| **Trailers play by themselves** while you browse | Nothing plays until you open a title |
| **"Who is watching?"** again and again | Picks your last profile for you |
| **Stays in memory** after you leave | Pauses, and Android can take its memory back. Back on the home page closes it |

Others report the same kind of trouble: [quiet voices under loud music](https://dreamdth.com/community/threads/voice-dialouge-audio-problem-in-ott-apps.125908) in Hotstar and other apps, [5.1 sound missing on some TVs](https://techenclave.com/t/257863), and [ads, long loading and buffering](https://www.m9.news/what-to-watch-on-ott/jiohotstar-complaints-poor-service-ads-buffering/amp/).

### Memory, measured

| Whole TV, same free episode | Used memory | Added by the app | Video and graphics buffers |
|---|---|---|---|
| Launcher only | 1910 MB | | 157 MB |
| **JStar playing** | 2240 to 2324 MB | **330 to 414 MB** | 260 MB |
| Official app playing | 2422 to 2439 MB | **512 to 529 MB** | 491 MB |

One 2.4 GB TCL TV with Android 14 and a few readings, so expect other numbers on yours.

### What we don't know yet

- **The Sony crash:** low memory is our best explanation, as we have no crash log. JStar plays a film on that TV, with about 450 MB still free in the first minutes. Longer viewing has not been measured.
- **The Dolby stops:** the log shows the TV's sound output refusing data (`AudioTrack write failed: -6`), not a slow network. Normal audio was fine, and restarting the TV cleared it. We don't know the cause. An early test build of JStar's dialogue boost had run on that TV before, and we have not ruled it out.

### When the official app is the better choice

You have a strong TV and want Dolby 5.1, Atmos or 4K. JStar gets stereo sound, and 1080p is the most we have seen in it.

## Features

**Watching**
- **Clean player:** the film opens in a new process, with the browsing pages gone from memory
- **Dialogue boost:** quiet parts about 9 dB louder, loud parts about 5 dB, voices lifted up to 3.5 dB more (Android 9 and newer)
- **Quality, audio language and subtitles** all work from the remote
- **Skip buttons** are pressed for you
- **Picks up again:** if the TV ends the page for lack of memory, JStar reopens the film where it was

**Browsing**
- **Made for a remote:** rows, pop-ups, side menu, profiles and player, no mouse pointer
- **Fits phones too:** menu at the bottom, rows that follow your finger, films sideways and full screen. Tested on an emulator so far
- **Remembers your profile** and chooses it at launch
- **Quiet and quick:** no trailers in the background, few animations, smaller pictures
- **Fewer ads:** known ad and tracker hosts are blocked. Ads built into the stream still play

**Small**
- About 240 KB, Android 5.0 and newer
- **Tells you about updates** and installs them after you confirm
- No account of its own, no server, nothing collected. At launch it asks GitHub for the newest version

## Install

You need a TV or phone with Android 5.0 or newer. JStar uses the device's own WebView, so update **Android System WebView** in the Play Store first.

**On the TV, with the Downloader app**

1. Install **Downloader** by AFTVnews from the Play Store and allow it to install unknown apps
2. Enter the code **`9222074`**, which always gives the newest version. Or type the address:

   ```
   https://github.com/AnantPlay/jstar/releases/latest/download/JStar.apk
   ```
3. Choose Install

**From a computer:** turn on network debugging on the TV, run `adb connect <tv-ip>:5555`, then `adb install JStar.apk`. You can also [build it yourself](CONTRIBUTING.md#build).

The [user guide](docs/GUIDE.md) covers the remote, login and common problems.

## Status

| | |
|---|---|
| Free episodes and live cricket, without login | Work (Android 14) |
| Login and paid titles | Work (Android 14) |
| Dialogue boost | Works (Android 14), tuned by ear on one TV |
| Quality, audio and subtitle pickers, profiles | Work (Android 14) |
| Phones | Work on an emulator (Android 16), not tried on a real one yet |
| Skip buttons | Not tested yet |
| Android 5 to 13 | Should install, not tested. Hotstar's site may refuse an old WebView |

## More

- [Changelog](CHANGELOG.md)
- [User guide](docs/GUIDE.md)
- [Contributing and building](CONTRIBUTING.md)
- [Disclaimer](DISCLAIMER.md)
- [MIT License](LICENSE)
