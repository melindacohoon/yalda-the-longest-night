// =====================================
// SHARED MOBILE TOUCH CONTROLS
// =====================================

export const mobileInput = {
  left: false,
  right: false,
  jump: false
};

// =====================================
// RESET INPUT
// =====================================

export function resetMobileInput() {

  mobileInput.left = false;
  mobileInput.right = false;
  mobileInput.jump = false;

  document
    .querySelectorAll('#mobile-controls button')
    .forEach(button => {
      button.classList.remove('pressed');
    });

}

// =====================================
// INITIALIZE TOUCH BUTTONS
// =====================================

export function initializeMobileControls() {

  const bindButton = (id, inputKey) => {

    const button = document.getElementById(id);

    if (!button) return;

    let activePointer = null;

    button.addEventListener('pointerdown', event => {

      event.preventDefault();

      if (activePointer !== null) return;

      activePointer = event.pointerId;

      button.setPointerCapture(event.pointerId);

      mobileInput[inputKey] = true;

      button.classList.add('pressed');

    });

    const release = event => {

      if (event.pointerId !== activePointer) return;

      activePointer = null;

      mobileInput[inputKey] = false;

      button.classList.remove('pressed');

    };

    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);

    button.addEventListener('contextmenu', event => {
      event.preventDefault();
    });

  };

  bindButton('move-left', 'left');
  bindButton('move-right', 'right');
  bindButton('jump-button', 'jump');

  // Prevent stuck controls when leaving the browser.

  window.addEventListener('blur', resetMobileInput);

  document.addEventListener('visibilitychange', () => {

    if (document.hidden) {
      resetMobileInput();
    }

  });

}

// =====================================
// SHOW MOBILE CONTROLS
// =====================================

export function showMobileControls(scene) {

  resetMobileInput();

  document.body.classList.add('mobile-gameplay');

  requestAnimationFrame(() => {
    scene.game.scale.refresh();
  });

  scene.events.once('shutdown', () => {
    hideMobileControls(scene);
  });

}

// =====================================
// HIDE MOBILE CONTROLS
// =====================================

export function hideMobileControls(scene) {

  resetMobileInput();

  document.body.classList.remove('mobile-gameplay');

  requestAnimationFrame(() => {
    scene.game.scale.refresh();
  });

}

// =====================================
// SINGLE JUMP PER PRESS
// =====================================

export function consumeMobileJump() {

  if (!mobileInput.jump) return false;

  mobileInput.jump = false;

  return true;

}

// =====================================
// DETECT TOUCHSCREEN DEVICES
// =====================================

export function isTouchDevice() {
  return window.matchMedia('(any-pointer: coarse)').matches;
}
