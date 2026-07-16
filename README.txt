====================================================================
FOR DIVITA — a birthday website
Read me first! No coding knowledge needed. Just follow the steps.
====================================================================

WHAT'S IN THIS FOLDER
----------------------------------------------------------------
Divita Birthday/
  index.html      <- the website itself (never needs editing)
  style.css        <- all the colours, fonts and animations
  script.js         <- all the interactive behaviour
  README.txt       <- this file
  assets/
    left.jpg        <- a placeholder photo (replace with a real one)
    right.jpg       <- a placeholder photo (replace with a real one)
    audio1.mp3      <- a placeholder (silent) song (replace with a real one)
    audio2.mp3      <- a placeholder (silent) song (replace with a real one)
    audio3.mp3      <- a placeholder (silent) song (replace with a real one)

Right now the site already works end-to-end — it just has soft
pastel placeholder photos and silent placeholder music. The site
will look and sound "finished" the moment you swap those 5 files
for your own. You do not need to change index.html, style.css,
or script.js to do this.


STEP 1 — ADD YOUR TWO PHOTOS
----------------------------------------------------------------
1. Open the "assets" folder.
2. Find two photos you'd like to use (portrait/vertical photos
   look best, since they're shown like small Polaroid prints).
3. Rename your photos to exactly:
      left.jpg
      right.jpg
   (If your photos are .png or .heic, re-save or export them as
   .jpg first — most phones and "Photos" apps can do this with a
   "Share" or "Export" option.)
4. Drop them into the "assets" folder, replacing the placeholder
   files. Keep the file names exactly as above (all lowercase).


STEP 2 — ADD YOUR THREE SONGS
----------------------------------------------------------------
The site plays three different songs at three different moments:
  audio1.mp3  ->  plays from the "You Got It!" screen through the
                  "Hi Divita" greeting screen
  audio2.mp3  ->  plays from the "Happiest Birthday!!" screen
                  through the birthday wish screen
  audio3.mp3  ->  plays once, on the very last screen, and is
                  allowed to finish naturally

1. Pick three songs (or the same song three times, if you prefer).
2. Make sure each one is saved as an .mp3 file.
3. Rename them exactly to audio1.mp3, audio2.mp3, and audio3.mp3.
4. Drop them into the "assets" folder, replacing the placeholders.

A note on file size: phones can play large audio files just fine,
but smaller files (a few MB, not tens of MB) will start faster for
Divita. Most "convert to mp3" or "compress mp3" tools online can
shrink a file if needed.

A note on music autoplay: phones and browsers sometimes block a
website from playing sound automatically. This site already
handles that gracefully — if a browser blocks it, a small message
appears ("Tap anywhere to continue the music") and the song starts
as soon as the next tap happens. This is normal and not a bug.


STEP 3 — PREVIEW IT ON YOUR OWN COMPUTER (OPTIONAL)
----------------------------------------------------------------
Before sharing it, you can check your changes yourself:
  - Find the "index.html" file inside the "Divita Birthday" folder.
  - Double-click it. It will open in your web browser and behave
    exactly like the finished website.
  - Close the tab and reopen index.html any time you want to check
    changes again.


STEP 4 — UPLOAD THE PROJECT TO GITHUB
----------------------------------------------------------------
GitHub is a free place to host the website so you can send Divita
a real, working link. This uses GitHub's website only — no coding
commands needed.

1. Go to https://github.com and create a free account if you don't
   already have one (top-right "Sign up").
2. Once signed in, click the "+" icon in the top-right corner, then
   click "New repository".
3. Give it a name, for example: divita-birthday
   (lowercase letters, numbers and hyphens only)
4. Leave it set to "Public", then click "Create repository".
5. On the next page, click the link that says
   "uploading an existing file".
6. On your computer, open the "Divita Birthday" folder so you can
   see index.html, style.css, script.js, README.txt, and the
   assets folder all together.
7. Drag all of those files AND the whole "assets" folder into the
   upload box on the GitHub page at the same time. (Modern browsers
   like Chrome or Edge will keep the assets folder structure intact
   when you drag a folder in — this matters, since the website
   expects assets/left.jpg, not left.jpg on its own.)
8. Scroll down and click the green "Commit changes" button.


STEP 5 — TURN ON GITHUB PAGES
----------------------------------------------------------------
1. In your new repository, click "Settings" (top menu).
2. In the left sidebar, click "Pages".
3. Under "Build and deployment" -> "Source", choose
   "Deploy from a branch".
4. Under "Branch", choose "main" and "/ (root)", then click "Save".
5. Wait 1–3 minutes. Refresh the page — GitHub will show a message
   like "Your site is live at https://yourusername.github.io/divita-birthday/".


STEP 6 — SHARE THE WEBSITE
----------------------------------------------------------------
Copy that https://yourusername.github.io/divita-birthday/ link and
send it to Divita however you like — text message, WhatsApp,
Instagram, email. When she opens it on her phone, she'll see the
envelope screen first.

Tip: open the link yourself first, on your own phone, just to
double check the photos, music and passcode all feel right before
sending it to her.


CUSTOMISING THE PASSCODE (OPTIONAL)
----------------------------------------------------------------
The default passcode is 160706.

To change it:
1. Open the "script.js" file in any plain text editor (Notepad on
   Windows, TextEdit on Mac — or, on GitHub, click the file, then
   click the pencil/edit icon).
2. Near the top, find this line:
      var CORRECT_PASSCODE = '160706';
3. Replace 160706 with any 6 digits you'd like, keeping the quote
   marks, for example:
      var CORRECT_PASSCODE = '040525';
4. Save the file (and if you're editing on GitHub, click
   "Commit changes" to save it there too).


A FEW GOOD-TO-KNOW NOTES
----------------------------------------------------------------
- Works on iPhone, Android, and desktop browsers (Chrome, Safari,
  Edge, Firefox).
- The site respects "Reduce Motion" accessibility settings — if
  Divita has that turned on, animations will be gentler.
- Nothing about this site is private/secure in a technical sense —
  the passcode is a fun surprise, not real security. Anyone who
  guesses it (or reads script.js) can see the code. That's fine for
  a birthday gift, just don't use it for anything sensitive.
- If you ever want to start over with a fresh copy, keep a backup
  of this original folder before making edits.

Happy birthday, Divita. 🎂
