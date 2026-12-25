# Changelog

## 1.7

JStar now works on phones too, and has a new icon.

**New**
- **Phone layout.** Hotstar's site for phones only says "Download the App", so JStar fits the full site to the screen: menu at the bottom, bigger posters, rows that follow your finger. Your login and profiles work the same
- **Player by touch.** Films open sideways and full screen. The first tap only shows the buttons, and the Quality and Audio lists open with a tap
- **Icon in your phone's shape:** round, square or whatever your launcher uses, on Android 8 and newer

**Known problems**
- Phones were tested on an emulator with Android 16, not yet on a real one
- Opened before the internet is ready, JStar can stay on a black error page. Close it and open it again
- At the very end of Home on a phone, grey loading boxes can stay until you scroll up a little

**On a TV** nothing changes in this version.

**Update:** JStar 1.6 shows a popup when you open it. From 1.5 or older, use Downloader code `9222074`. Your login stays.

## 1.6

JStar stays open when you leave it, and has a new home on GitHub.

**Changed**
- **No longer closes in the background.** Leaving JStar pauses it. Open it again and the film is where you left it. Nothing plays on while you are away
- **Gives memory back when the TV needs it.** Android may drop the paused page, and JStar then opens the same page again
- **New address:** github.com/AnantPlay/jstar. Old links still work, and the new Downloader code is `9222074`

**Fixed**
- **Closed itself during an update.** Android's update and settings screens made JStar quit. It now stays open behind them until the update is installed

**Update by hand this once:** 1.5 and older cannot see this version, because of the new address. Use Downloader code `9222074`. Your login stays, and later versions show the popup again.

## 1.5

A small release that makes JStar easier to open after installing.

**Fixed**
- **"Open" was grey after installing.** JStar only had the Android TV launcher entry, and the installer looks for the normal one. It now has both
- **No icon on phones.** The same change adds one. JStar is made for a TV remote, and touch has not been tested

**Checked**
- Plays a film on the 2 GB Sony where the official app closed, the TV JStar was started for

**Update:** this version cannot see newer ones, as JStar has moved. Install the newest by hand with Downloader code `9222074`. Your login stays.

## 1.4

A fix release. If the arrows on your remote did nothing while a film was open, this is for you.

**Fixed**
- **Arrows dead in the player.** Many TV remotes also register as a joystick, and the browser engine kept their arrows for games. OK worked, arrows did not. Seen on a TCL remote
- **Player buttons left too soon.** They went away after 3 seconds, and the next arrow press skipped the film instead of moving to Quality. They now stay about 8 seconds after each press

**Update:** this version cannot see newer ones, as JStar has moved. Install the newest by hand with Downloader code `9222074`. Your login stays.

## 1.3

Clearer voices, working player menus, and updates from inside the app.

**New**
- **Dialogue boost**, always on in the player: quiet parts about 9 dB louder, loud parts about 5 dB, voices lifted a little more. Needs Android 9 or newer
- **Update popup:** JStar tells you about a new version and installs it after you confirm
- **Remembers your profile** and picks it when "Who is watching?" appears at launch
- **Downloader code `9222074`** always gives the newest version

**Fixed**
- Quality, audio language and subtitles can be chosen with the remote
- "Who is watching?" can be used with the remote
- The highlight no longer stays on screen after the player's buttons are gone
- OK on the seek bar no longer jumps to the middle of the film

**Known problem:** the arrows do nothing in the player with some remotes. Fixed in 1.4.

## 1.2

The first public release: Hotstar's website as a light Android TV app of about 230 KB.

- **Clean player:** the film opens in a new process, with the browsing pages gone from memory. On our test TV, playing took 330 to 414 MB, against 512 to 529 MB in the official app
- **Made for a remote:** rows, title pop-ups, side menu and player
- **Quiet:** no trailers in the background, few animations, smaller pictures
- **Fewer ads:** known ad and tracker hosts are blocked
- **Closes when you leave**, so nothing stays in memory
- Android 5.0 and newer

**No update popup yet:** install the next version by hand or with Downloader code `9222074`.
