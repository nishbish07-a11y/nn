document.addEventListener('DOMContentLoaded', () => {
  /* =========================================
     1. BACKGROUND MUSIC (music.mp3)
     ========================================= */
  const bgMusic = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-toggle');
  let musicStarted = false;

  function startMusic() {
    if (!musicStarted && bgMusic) {
      bgMusic.volume = 0.5;
      bgMusic.play()
        .then(() => {
          musicStarted = true;
          musicBtn.textContent = '🎵';
          musicBtn.classList.remove('muted');
        })
        .catch(() => {
          // Browser blocked autoplay until next explicit interaction
        });
    }
  }

  // Trigger music on first click or touch anywhere on the page
  document.addEventListener('pointerdown', startMusic, { once: true });

  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (bgMusic.paused) {
      bgMusic.play();
      musicStarted = true;
      musicBtn.textContent = '🎵';
      musicBtn.classList.remove('muted');
    } else {
      bgMusic.pause();
      musicBtn.textContent = '🔇';
      musicBtn.classList.add('muted');
    }
  });

  /* =========================================
     2. FLOATING HEARTS HELPER
     ========================================= */
  const heartsContainer = document.getElementById('hearts-container');

  function spawnHearts(count = 12) {
    const symbols = ['♥', '♡', '💕'];
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const heart = document.createElement('span');
        heart.className = 'floating-heart';
        heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        heart.style.left = Math.random() * 96 + 'vw';
        heart.style.fontSize = 14 + Math.random() * 14 + 'px';
        heart.style.animationDuration = 3 + Math.random() * 2.5 + 's';
        heartsContainer.appendChild(heart);

        setTimeout(() => heart.remove(), 5500);
      }, i * 140);
    }
  }

  /* =========================================
     3. SCREEN NAVIGATION
     ========================================= */
  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) target.classList.add('active');
  }

  document.querySelectorAll('.next-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextId = btn.getAttribute('data-next');
      if (nextId) showScreen(nextId);
    });
  });

  /* =========================================
     4. SCRATCH CARD LOGIC (Bug-Free Touch & Mouse)
     ========================================= */
  const canvas = document.getElementById('scratch-canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const revealBtn = document.getElementById('reveal-btn');
  const scratchContinue = document.getElementById('scratch-continue');

  let isDrawing = false;
  let isRevealed = false;

  function initScratchCard() {
    isRevealed = false;
    canvas.style.opacity = '1';
    canvas.style.pointerEvents = 'auto';
    scratchContinue.classList.add('hidden');
    revealBtn.classList.remove('hidden');

    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pastel gradient cover matching the video
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, '#f4b8d4');
    grad.addColorStop(0.5, '#e8bce8');
    grad.addColorStop(1, '#f7c5b8');

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle sparkles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    for (let i = 0; i < 25; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * rect.width, Math.random() * rect.height, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // "Scratch here ♥" label
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 18px Quicksand, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Scratch here ♥', rect.width / 2, rect.height / 2);
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function scratchAt(x, y) {
    if (isRevealed) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    checkScratchPercentage();
  }

  function checkScratchPercentage() {
    if (isRevealed) return;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparent = 0;
    const step = 16; // Sample every 4th pixel for fast performance

    for (let i = 3; i < pixels.length; i += step) {
      if (pixels[i] === 0) transparent++;
    }

    const totalSampled = pixels.length / step;
    if (transparent / totalSampled > 0.42) {
      completeScratch();
    }
  }

  function completeScratch() {
    if (isRevealed) return;
    isRevealed = true;
    canvas.style.opacity = '0';
    canvas.style.pointerEvents = 'none';
    scratchContinue.classList.remove('hidden');
    spawnHearts(14);
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDrawing = true;
    canvas.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    scratchAt(pos.x, pos.y);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;
    const pos = getPointerPos(e);
    scratchAt(pos.x, pos.y);
  });

  canvas.addEventListener('pointerup', () => {
    isDrawing = false;
  });

  revealBtn.addEventListener('click', completeScratch);
  scratchContinue.addEventListener('click', () => showScreen('screen-2'));

  initScratchCard();

  /* =========================================
     5. TAP EACH ONE (SCREEN 4)
     ========================================= */
  const tapItems = document.querySelectorAll('.tap-item');
  const tapContinue = document.getElementById('tap-continue');
  let revealedCount = 0;

  tapItems.forEach((item) => {
    item.addEventListener('click', () => {
      if (!item.classList.contains('revealed')) {
        item.classList.add('revealed');
        item.textContent = item.getAttribute('data-msg');
        revealedCount++;
        if (revealedCount === tapItems.length) {
          tapContinue.classList.remove('hidden');
        }
      }
    });
  });

  /* =========================================
     6. GROWING FORGIVE BUTTON (SCREEN 5)
     ========================================= */
  const forgiveBtn = document.getElementById('forgive-btn');
  const notYetBtn = document.getElementById('not-yet-btn');
  const forgivePrompt = document.getElementById('forgive-prompt');

  const noSteps = [
    { prompt: "Please? I'm really sorry 🥺", noText: 'Hmm... still thinking' },
    { prompt: "I'll listen more, I promise", noText: 'Maybe...' },
    { prompt: "I can't stop thinking about you ♥", noText: 'Almost...' },
    { prompt: "Okay... I'll wait right here.", noText: 'Okay...' }
  ];

  let noClickCount = 0;

  notYetBtn.addEventListener('click', () => {
    if (noClickCount < noSteps.length) {
      forgivePrompt.textContent = noSteps[noClickCount].prompt;
      notYetBtn.textContent = noSteps[noClickCount].noText;
      noClickCount++;

      // Grow Forgive button
      const newFontSize = 0.95 + noClickCount * 0.38;
      const newPadY = 10 + noClickCount * 6;
      const newPadX = 28 + noClickCount * 16;
      forgiveBtn.style.fontSize = `${newFontSize}rem`;
      forgiveBtn.style.padding = `${newPadY}px ${newPadX}px`;

      // Shrink Not Yet button
      const shrinkScale = Math.max(0.65, 1 - noClickCount * 0.09);
      notYetBtn.style.transform = `scale(${shrinkScale})`;
    } else {
      // Hide "Not yet" once it reaches the final stage
      notYetBtn.classList.add('hidden');
    }
  });

  forgiveBtn.addEventListener('click', () => {
    showScreen('screen-6');
    spawnHearts(24);
    startTypewriter();
  });

  /* =========================================
     7. TYPEWRITER LOVE LETTER & REPLAY (SCREEN 6)
     ========================================= */
  const letterText =
    "Hey nehal,\n" +
    "I'm truly sorry. I know I hurt you, and I've felt bad about it ever since.\n" +
    "You mean the world to me. Thank you for opening this i can't fix the mistakes i had done in past but believe or not i'm truly shamed about everything which hurts you..\n" +
    "I promise i will not repeat this kind of mistake ever again. can we be freinds again please 😭😭";

  const typewriterEl = document.getElementById('typewriter-text');
  let typeTimer = null;

  function startTypewriter() {
    clearInterval(typeTimer);
    typewriterEl.textContent = '';
    let idx = 0;

    typeTimer = setInterval(() => {
      if (idx < letterText.length) {
        typewriterEl.textContent += letterText.charAt(idx);
        idx++;
      } else {
        clearInterval(typeTimer);
      }
    }, 42);
  }

  document.getElementById('replay-btn').addEventListener('click', () => {
    // Reset Tap Items
    revealedCount = 0;
    tapItems.forEach((item) => {
      item.classList.remove('revealed');
      item.innerHTML = '<span class="heart-icon">♥</span>';
    });
    tapContinue.classList.add('hidden');

    // Reset Forgive Screen
    noClickCount = 0;
    forgivePrompt.textContent = 'Can you forgive me?';
    notYetBtn.textContent = 'Not yet';
    notYetBtn.classList.remove('hidden');
    notYetBtn.style.transform = 'scale(1)';
    forgiveBtn.style.fontSize = '0.95rem';
    forgiveBtn.style.padding = '10px 28px';

    // Back to Screen 1 & Reset Scratch Card
    showScreen('screen-1');
    setTimeout(initScratchCard, 50);
  });
});