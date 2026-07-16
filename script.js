/* ============================================================
   FOR DIVITA — behaviour
   ------------------------------------------------------------
   Table of contents:
     1.  Config & state
     2.  Small utilities
     3.  Ambient background (petals / particles / confetti)
     4.  Audio manager (crossfade + autoplay fallback)
     5.  Typewriter reveal helper
     6.  Preloader
     7.  Screen navigation engine
     8.  Screen 1  — envelope logic
     9.  Screen 2  — passcode logic
     10. Screen enter choreography (screens 3–10)
     11. Easter egg
     12. Global input (tap / swipe / keyboard)
     13. Bootstrap
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 1. CONFIG & STATE ---------- */

  // Change this 6-digit code to set your own passcode. See README.txt.
  var CORRECT_PASSCODE = '160706';

  var screenIds = ['screen-1', 'screen-2', 'screen-3', 'screen-4', 'screen-5',
                    'screen-6', 'screen-7', 'screen-8', 'screen-9', 'screen-10'];
  var screenEls = screenIds.map(function (id) { return document.getElementById(id); });

  var currentIndex = 0;      // index into screenIds / screenEls
  var screenLocked = false;  // true while a screen's entrance choreography is still playing
  var appReady = false;      // true once the loader has finished

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var petalsContainer = document.getElementById('petals-container');
  var particlesContainer = document.getElementById('particles-container');
  var confettiContainer = document.getElementById('confetti-container');
  var flashOverlayEl = document.getElementById('flash-overlay');
  var audioHintEl = document.getElementById('audioHint');

  var audioEls = {
    1: document.getElementById('audio1'),
    2: document.getElementById('audio2'),
    3: document.getElementById('audio3')
  };
  var currentAudioKey = null;

  /* ---------- 2. SMALL UTILITIES ---------- */

  function vibrate(ms) {
    if (navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (err) { /* ignore unsupported devices */ }
    }
  }

  // Reveals the "tap anywhere" hint inside a given screen element, if it has one.
  function showHint(screenEl) {
    var hint = screenEl && screenEl.querySelector('.tap-hint');
    if (hint) hint.classList.add('visible');
  }

  function randomBetween(min, max) { return min + Math.random() * (max - min); }

  /* ---------- 3. AMBIENT BACKGROUND ---------- */

  function spawnPetal() {
    var el = document.createElement('div');
    el.className = 'petal';
    var size = randomBetween(10, 24);
    el.style.width = size + 'px';
    el.style.height = (size * 0.8) + 'px';
    el.style.left = randomBetween(0, 100) + 'vw';
    var duration = randomBetween(10, 18);
    el.style.animationDuration = duration + 's';
    el.style.setProperty('--drift', randomBetween(-40, 40) + 'px');
    petalsContainer.appendChild(el);
    setTimeout(function () { el.remove(); }, duration * 1000 + 300);
  }

  function spawnParticle() {
    var el = document.createElement('div');
    el.className = 'particle';
    var size = randomBetween(3, 7);
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = randomBetween(0, 100) + 'vw';
    el.style.top = randomBetween(0, 100) + 'vh';
    var duration = randomBetween(6, 11);
    el.style.animationDuration = duration + 's';
    el.style.setProperty('--px', randomBetween(-30, 30) + 'px');
    particlesContainer.appendChild(el);
    setTimeout(function () { el.remove(); }, duration * 1000 + 300);
  }

  function startAmbientLoops() {
    if (prefersReducedMotion) return;
    spawnPetal();
    spawnParticle();
    setInterval(function () {
      if (petalsContainer.childElementCount < 14) spawnPetal();
    }, 1400);
    setInterval(function () {
      if (particlesContainer.childElementCount < 24) spawnParticle();
    }, 480);
  }

  // Soft pastel confetti burst, used once on the birthday screen (~5 seconds total).
  function spawnConfettiBurst() {
    if (prefersReducedMotion) return;
    var colors = ['#F3D9DE', '#E4DDF0', '#EADFC0', '#FFFDF9', '#CFC2E6'];
    var count = 46;
    for (var i = 0; i < count; i++) {
      (function () {
        var delay = randomBetween(0, 700);
        setTimeout(function () {
          var el = document.createElement('div');
          el.className = 'confetti-piece';
          var w = randomBetween(6, 12);
          el.style.width = w + 'px';
          el.style.height = (w * 0.4) + 'px';
          el.style.left = randomBetween(0, 100) + 'vw';
          el.style.background = colors[Math.floor(Math.random() * colors.length)];
          el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
          var duration = randomBetween(3.2, 5);
          el.style.animationDuration = duration + 's';
          confettiContainer.appendChild(el);
          setTimeout(function () { el.remove(); }, duration * 1000 + 300);
        }, delay);
      })();
    }
  }

  /* ---------- 4. AUDIO MANAGER ---------- */
  // Only one track ever plays at a time. Changing tracks always fades the
  // current one out completely (~1s) before fading the next one in (~1s).

  function fadeAudio(el, toVolume, duration, onDone) {
    var fromVolume = el.volume;
    var startTime = performance.now();
    function step(now) {
      var t = Math.min(1, (now - startTime) / duration);
      el.volume = fromVolume + (toVolume - fromVolume) * t;
      if (t < 1) {
        requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      }
    }
    requestAnimationFrame(step);
  }

  function showAudioHint() { audioHintEl.classList.add('visible'); }
  function hideAudioHint() { audioHintEl.classList.remove('visible'); }

  function attemptPlay(el) {
    var playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.then(hideAudioHint).catch(function () {
        // Autoplay was blocked — show a gentle hint and retry on the next tap.
        showAudioHint();
        var retry = function () {
          el.play().then(hideAudioHint).catch(function () {});
        };
        document.addEventListener('pointerdown', retry, { once: true });
      });
    }
  }

  // key: 1, 2, 3, or null (null just fades out whatever is currently playing).
  function switchTrack(key) {
    var prevKey = currentAudioKey;
    var playNext = function () {
      if (key === null) { currentAudioKey = null; return; }
      var nextEl = audioEls[key];
      nextEl.currentTime = 0;
      nextEl.volume = 0;
      attemptPlay(nextEl);
      fadeAudio(nextEl, 1, 1000);
      currentAudioKey = key;
    };
    if (prevKey !== null && audioEls[prevKey]) {
      var prevEl = audioEls[prevKey];
      fadeAudio(prevEl, 0, 1000, function () {
        prevEl.pause();
        playNext();
      });
    } else {
      playNext();
    }
  }

  function stopCurrentAudio() { switchTrack(null); }

  /* ---------- 5. TYPEWRITER REVEAL ---------- */

  function typewriterReveal(el, text, speedMs) {
    el.textContent = '';
    if (prefersReducedMotion) { el.textContent = text; return; }
    var caret = document.createElement('span');
    caret.className = 'type-caret';
    caret.textContent = '|';
    el.appendChild(caret);
    var i = 0;
    function step() {
      if (i < text.length) {
        caret.insertAdjacentText('beforebegin', text.charAt(i));
        i++;
        setTimeout(step, speedMs);
      } else {
        caret.remove();
      }
    }
    step();
  }

  /* ---------- 6. PRELOADER ---------- */

  function preloadAssets() {
    var imagePromises = ['assets/left.jpg', 'assets/right.jpg'].map(function (src) {
      return new Promise(function (resolve) {
        var img = new Image();
        img.onload = resolve;
        img.onerror = resolve; // never block the gift on a missing placeholder
        img.src = src;
      });
    });

    var fontPromise = (document.fonts && document.fonts.ready)
      ? document.fonts.ready.catch(function () {})
      : Promise.resolve();

    var audioPromises = [1, 2, 3].map(function (n) {
      return new Promise(function (resolve) {
        var el = audioEls[n];
        if (el.readyState >= 2) { resolve(); return; }
        var done = function () {
          el.removeEventListener('canplaythrough', done);
          el.removeEventListener('error', done);
          resolve();
        };
        el.addEventListener('canplaythrough', done);
        el.addEventListener('error', done);
      });
    });

    var safetyTimeout = new Promise(function (resolve) { setTimeout(resolve, 4000); });
    var minDisplay = new Promise(function (resolve) { setTimeout(resolve, 1100); });

    Promise.race([
      Promise.all(imagePromises.concat([fontPromise], audioPromises)),
      safetyTimeout
    ]).then(function () { return minDisplay; }).then(hideLoader);
  }

  function hideLoader() {
    document.getElementById('loader').classList.add('loader--hidden');
    appReady = true;
    startAmbientLoops();
    setTimeout(function () { showHint(screenEls[0]); }, 1700);
  }

  /* ---------- 7. SCREEN NAVIGATION ENGINE ---------- */

  function goToScreen(nextIndex) {
    if (nextIndex === currentIndex) return;
    var currentEl = screenEls[currentIndex];
    var nextEl = screenEls[nextIndex];
    currentEl.classList.remove('active');
    currentEl.classList.add('leaving');
    setTimeout(function () { currentEl.classList.remove('leaving'); }, 1200);
    nextEl.classList.add('active');
    currentIndex = nextIndex;
    onScreenEnter(currentIndex);
  }

  function advance() {
    if (screenLocked) return;
    if (currentIndex >= screenEls.length - 1) return;
    goToScreen(currentIndex + 1);
  }

  function onScreenEnter(index) {
    switch (index) {
      case 2: enterGotItScreen(); break;
      case 3: enterGreetingScreen(); break;
      case 4: enterBirthdayScreen(); break;
      case 5: enterWishScreen(); break;
      case 6: enterWaitScreen(); break;
      case 7: enterFunfactScreen(); break;
      case 8: enterProtipScreen(); break;
      case 9: enterFinalScreen(); break;
      default: break;
    }
  }

  /* ---------- 8. SCREEN 1 — ENVELOPE ---------- */

  var envelopeOpened = false;

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;
    document.getElementById('envelope').classList.add('envelope--open');
    setTimeout(function () {
      screenEls[0].classList.add('envelope-bright');
    }, 900);
    setTimeout(function () { goToScreen(1); }, 2100);
  }

  /* ---------- 9. SCREEN 2 — PASSCODE ---------- */

  var enteredDigits = [];
  var passcodeBusy = false;
  var circleEls = Array.prototype.slice.call(document.querySelectorAll('#passcodeCircles .circle'));
  var passcodeCirclesEl = document.getElementById('passcodeCircles');
  var passcodeErrorEl = document.getElementById('passcodeError');
  var lockIconEl = document.getElementById('lockIcon');

  function handleDigit(digit) {
    if (passcodeBusy || enteredDigits.length >= 6) return;
    enteredDigits.push(String(digit));
    circleEls[enteredDigits.length - 1].classList.add('filled');
    vibrate(8);
    if (enteredDigits.length === 6) {
      passcodeBusy = true;
      setTimeout(validatePasscode, 350);
    }
  }

  function handleDelete() {
    if (passcodeBusy || enteredDigits.length === 0) return;
    circleEls[enteredDigits.length - 1].classList.remove('filled');
    enteredDigits.pop();
  }

  function validatePasscode() {
    if (enteredDigits.join('') === CORRECT_PASSCODE) {
      unlockSuccess();
    } else {
      wrongPasscode();
    }
  }

  function wrongPasscode() {
    passcodeCirclesEl.classList.add('shake');
    vibrate(200);
    passcodeErrorEl.classList.add('visible');
    setTimeout(function () { passcodeErrorEl.classList.remove('visible'); }, 2000);
    setTimeout(function () {
      passcodeCirclesEl.classList.remove('shake');
      circleEls.forEach(function (c) { c.classList.remove('filled'); });
      enteredDigits = [];
      passcodeBusy = false;
    }, 650);
  }

  function unlockSuccess() {
    lockIconEl.classList.add('unlocked');
    setTimeout(function () {
      flashOverlayEl.classList.add('flash');
      setTimeout(function () { flashOverlayEl.classList.remove('flash'); }, 420);
    }, 350);
    setTimeout(function () { goToScreen(2); }, 750);
  }

  document.getElementById('keypad').addEventListener('click', function (e) {
    var btn = e.target.closest('.key');
    if (!btn || btn.classList.contains('key--empty')) return;
    if (btn.id === 'keyDelete') { handleDelete(); return; }
    if (btn.dataset.digit !== undefined) handleDigit(btn.dataset.digit);
  });

  /* ---------- 10. SCREEN ENTER CHOREOGRAPHY ---------- */

  // Screen 3 — "You Got It!"
  function enterGotItScreen() {
    screenLocked = true;
    switchTrack(1);
    typewriterReveal(document.getElementById('gotItText'), 'You Got It!', 75);
    setTimeout(function () {
      showHint(screenEls[2]);
      screenLocked = false;
    }, 1700);
  }

  // Screen 4 — Greeting ("Hi" then "Divita" letter by letter)
  function enterGreetingScreen() {
    screenLocked = true;
    var nameEl = document.getElementById('nameLetters');
    nameEl.textContent = '';
    setTimeout(function () { typewriterReveal(nameEl, 'Divita', 120); }, 1500);
    setTimeout(function () {
      showHint(screenEls[3]);
      screenLocked = false;
    }, 2300);
  }

  // Screen 5 — Birthday page (crossfade to audio2, confetti, polaroids)
  function enterBirthdayScreen() {
    screenLocked = true;
    switchTrack(2);
    spawnConfettiBurst();
    setTimeout(function () {
      showHint(screenEls[4]);
      screenLocked = false;
    }, 1300);
  }

  // Screen 6 — Birthday wish (lines fade up one by one)
  function enterWishScreen() {
    screenLocked = true;
    var lines = Array.prototype.slice.call(document.querySelectorAll('#wishLines .wish-line'));
    lines.forEach(function (line, i) {
      setTimeout(function () { line.classList.add('revealed'); }, 250 + i * 260);
    });
    var linesDone = 250 + lines.length * 260;
    setTimeout(function () {
      document.getElementById('wishSubline').classList.add('revealed');
    }, linesDone + 300);
    setTimeout(function () {
      showHint(screenEls[5]);
      screenLocked = false;
    }, linesDone + 300 + 1100);
  }

  // Screen 7 — "Wait a Minute..." (also where audio2 fades out, per spec)
  function enterWaitScreen() {
    screenLocked = true;
    stopCurrentAudio();
    setTimeout(function () {
      document.getElementById('waitReveal').classList.add('revealed');
    }, 2000);
    setTimeout(function () {
      showHint(screenEls[6]);
      screenLocked = false;
    }, 2900);
  }

  // Screen 8 — Fun fact (one paragraph revealed per tap)
  var funfactRevealedCount = 0;

  function enterFunfactScreen() {
    funfactRevealedCount = 0;
    var paras = document.querySelectorAll('#funfactContent .funfact-para');
    paras.forEach(function (p) { p.classList.remove('revealed'); });
    var hintEl = screenEls[7].querySelector('.tap-hint');
    if (hintEl) hintEl.textContent = 'Tap to reveal';
    setTimeout(function () {
      revealNextFunfactPara();
      if (hintEl) hintEl.classList.add('visible');
    }, 350);
  }

  function revealNextFunfactPara() {
    var paras = document.querySelectorAll('#funfactContent .funfact-para');
    if (funfactRevealedCount >= paras.length) return;
    var para = paras[funfactRevealedCount];
    para.classList.add('revealed');
    funfactRevealedCount++;
    para.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
    if (funfactRevealedCount === paras.length) {
      var hintEl = screenEls[7].querySelector('.tap-hint');
      if (hintEl) hintEl.textContent = 'Tap anywhere to continue';
    }
  }

  function handleFunfactTap() {
    var paras = document.querySelectorAll('#funfactContent .funfact-para');
    if (funfactRevealedCount < paras.length) {
      revealNextFunfactPara();
    } else {
      advance();
    }
  }

  // Screen 9 — Pro tip (card lines fade in together)
  function enterProtipScreen() {
    screenLocked = true;
    var lines = Array.prototype.slice.call(document.querySelectorAll('.protip-card .protip-line'));
    lines.forEach(function (line, i) {
      setTimeout(function () { line.classList.add('revealed'); }, 250 + i * 180);
    });
    var total = 250 + lines.length * 180;
    setTimeout(function () {
      showHint(screenEls[8]);
      screenLocked = false;
    }, total + 700);
  }

  // Screen 10 — Final page (audio3, sequential reveal, easter egg)
  function enterFinalScreen() {
    switchTrack(3);
    setTimeout(function () { document.getElementById('finalHeadline').classList.add('revealed'); }, 400);
    setTimeout(function () { document.getElementById('finalName').classList.add('revealed'); }, 1900);
    setTimeout(function () { document.getElementById('finalFrom').classList.add('revealed'); }, 3400);
    setupEasterEgg();
  }

  /* ---------- 11. EASTER EGG ---------- */

  var easterEggTapCount = 0;
  var easterEggWired = false;

  function setupEasterEgg() {
    if (easterEggWired) return;
    easterEggWired = true;
    document.getElementById('finalNameTap').addEventListener('click', function (e) {
      e.stopPropagation();
      easterEggTapCount++;
      if (easterEggTapCount === 5) {
        showEasterEgg();
        easterEggTapCount = 0;
      }
    });
  }

  function showEasterEgg() {
    var el = document.getElementById('easterEgg');
    el.classList.add('visible');
    el.setAttribute('aria-hidden', 'false');
    setTimeout(function () {
      el.classList.remove('visible');
      el.setAttribute('aria-hidden', 'true');
    }, 4000);
  }

  /* ---------- 12. GLOBAL INPUT (tap / swipe / keyboard) ---------- */

  function handleGlobalTap(e) {
    if (!appReady) return;
    var target = (e && e.target && e.target.closest) ? e.target : null;
    if (target && (target.closest('.keypad') || target.closest('.final-name__tap'))) return;

    switch (currentIndex) {
      case 0: openEnvelope(); break;
      case 1: break; // passcode screen — handled entirely by the keypad
      case 7: handleFunfactTap(); break;
      case 9: break; // final screen — nothing further to advance to
      default: advance(); break;
    }
  }

  document.addEventListener('click', handleGlobalTap);

  // Swipe left as an alternative to tapping.
  var touchStartX = null, touchStartY = null;
  document.addEventListener('touchstart', function (e) {
    var t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });

  document.addEventListener('touchend', function (e) {
    if (touchStartX === null) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchStartX;
    var dy = t.clientY - touchStartY;
    touchStartX = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && dx < 0) {
      handleGlobalTap(e);
    }
  }, { passive: true });

  // Keyboard: ArrowRight advances; digits + backspace drive the passcode screen.
  document.addEventListener('keydown', function (e) {
    if (!appReady) return;
    if (currentIndex === 1) {
      if (e.key >= '0' && e.key <= '9') { handleDigit(e.key); return; }
      if (e.key === 'Backspace') { handleDelete(); return; }
      return;
    }
    if (e.key === 'ArrowRight') handleGlobalTap(e);
  });

  /* ---------- 13. BOOTSTRAP ---------- */

  function init() { preloadAssets(); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
