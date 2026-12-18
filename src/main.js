// Connect the stylesheet to Vite so changes appear immediately
import './style.css';

// =========================================
// 1. Editorial Note Popup (Once Per Session)
// =========================================
const NOTE_STORAGE_KEY = 'ruphoria_note_seen';
const noteOverlay = document.querySelector('#note-overlay');
const noteDismissButton = document.querySelector('#note-dismiss');

function dismissNotePopup() {
  if (!noteOverlay || noteOverlay.hidden || noteOverlay.classList.contains('is-leaving')) {
    return;
  }

  sessionStorage.setItem(NOTE_STORAGE_KEY, 'true');
  noteOverlay.classList.add('is-leaving');
  document.body.classList.remove('intro-open');

  const finishExit = () => {
    noteOverlay.hidden = true;
  };

  if (noteOverlay.getAnimations().length > 0) {
    noteOverlay.addEventListener('transitionend', (event) => {
      if (event.target === noteOverlay && event.propertyName === 'opacity') {
        finishExit();
      }
    });
  } else {
    finishExit();
  }
}

// Show the disclaimer once per browser tab session
if (sessionStorage.getItem(NOTE_STORAGE_KEY) === 'true') {
  noteOverlay.hidden = true;
} else {
  document.body.classList.add('intro-open');
  noteDismissButton.addEventListener('click', dismissNotePopup);

  // Allow keyboard visitors to dismiss with the Escape key too
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !noteOverlay.hidden) {
      dismissNotePopup();
    }
  });
}

// =========================================
// 2. Interactive Attractions Across Chapters
// =========================================
// Reusable helper so Moon, Garden Flower, and Portal work cleanly without repeating code
function setupAttractionToggle(buttonSelector, messageSelector) {
  const button = document.querySelector(buttonSelector);
  const message = document.querySelector(messageSelector);

  if (!button || !message) return;

  button.addEventListener('click', () => {
    const isVisible = message.classList.toggle('is-visible');
    button.classList.toggle('is-awakened', isVisible);
    button.setAttribute('aria-expanded', String(isVisible));
  });
}

setupAttractionToggle('#main-moon', '#moon-message');
setupAttractionToggle('#garden-flower', '#garden-message');
setupAttractionToggle('#other-side-portal', '#portal-poem');

// =========================================
// 3. Smooth Dream Beat Reveal While Scrolling
// =========================================
const revealBeats = document.querySelectorAll('.reveal-beat');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
  revealBeats.forEach((beat) => beat.classList.add('is-in-view'));
} else {
  const beatObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          // Stop watching once revealed so it stays gently visible
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealBeats.forEach((beat) => beatObserver.observe(beat));
}

// =========================================
// 4. Custom Magical Quill Cursor (Desktop Only)
// =========================================
function initMagicalCursor() {
  const cursor = document.querySelector('#magic-cursor');
  const hasFinePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;

  // Keep the normal cursor on touch screens or if the visitor prefers reduced motion
  if (!cursor || !hasFinePointer || prefersReducedMotion.matches) {
    return;
  }

  document.body.classList.add('has-magic-cursor');

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let currentTilt = 0;
  let lastSparkX = 0;
  let lastSparkY = 0;
  let hasMoved = false;
  let animationFrameId = null;

  function createSpark(x, y) {
    const spark = document.createElement('span');
    spark.className = 'cursor-spark';
    // Offset slightly behind the quill nib so sparks trail naturally
    spark.style.left = `${x + 4}px`;
    spark.style.top = `${y + 4}px`;
    document.body.appendChild(spark);

    // Clean up each spark after its CSS animation ends
    spark.addEventListener('animationend', () => {
      spark.remove();
    });
  }

  function animateCursor() {
    const dx = targetX - currentX;
    const dy = targetY - currentY;

    // Ease smoothly toward the actual mouse position
    currentX += dx * 0.26;
    currentY += dy * 0.26;

    // Gentle aerodynamic tilt as if a feather is carried through the air
    const targetTilt = Math.max(-11, Math.min(11, dx * 0.4 - dy * 0.14));
    currentTilt += (targetTilt - currentTilt) * 0.18;

    // Subtract 2px so the fine quill nib tip aligns directly with the pointer
    cursor.style.transform = `translate3d(${currentX - 2}px, ${currentY - 2}px, 0) rotate(${currentTilt.toFixed(2)}deg)`;

    const settled =
      Math.abs(dx) < 0.2 &&
      Math.abs(dy) < 0.2 &&
      Math.abs(currentTilt) < 0.15;

    if (!settled) {
      animationFrameId = requestAnimationFrame(animateCursor);
    } else {
      currentTilt = 0;
      cursor.style.transform = `translate3d(${targetX - 2}px, ${targetY - 2}px, 0) rotate(0deg)`;
      animationFrameId = null;
    }
  }

  document.addEventListener('mousemove', (event) => {
    targetX = event.clientX;
    targetY = event.clientY;

    if (!hasMoved) {
      hasMoved = true;
      currentX = targetX;
      currentY = targetY;
      lastSparkX = targetX;
      lastSparkY = targetY;
      cursor.classList.add('is-visible');
    }

    // Spawn a tiny sparkle only when the mouse travels far enough
    const distanceMoved = Math.hypot(targetX - lastSparkX, targetY - lastSparkY);
    if (distanceMoved >= 28) {
      createSpark(targetX, targetY);
      lastSparkX = targetX;
      lastSparkY = targetY;
    }

    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(animateCursor);
    }
  });

  // React gently when hovering over buttons or links
  document.addEventListener('mouseover', (event) => {
    const interactive = event.target.closest('a, button, [role="button"]');
    cursor.classList.toggle('is-hovering', Boolean(interactive));
  });

  document.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-visible');
  });

  document.addEventListener('mouseenter', () => {
    if (hasMoved) {
      cursor.classList.add('is-visible');
    }
  });
}

initMagicalCursor();
