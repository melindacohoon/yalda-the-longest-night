import { saveCheckpoint, clearCheckpoint } from './SaveManager.js';

// =====================================
// SHARED PAUSE MENU
// =====================================

export function initializePauseMenu(game) {

  const pauseButton =
    document.getElementById('pause-button');

  if (!pauseButton) return;

  let pausedScene = null;
  let overlay = null;

  // CLOSE PAUSE MENU

  function closeMenu() {

    if (overlay) {
      overlay.remove();
      overlay = null;
    }

    pauseButton.textContent = '⏸ Pause';
    pauseButton.setAttribute('aria-label', 'Pause game');

  }

  // RESUME GAME

  function resumeGame() {

    if (!pausedScene) return;

    const scene = pausedScene;

    pausedScene = null;

    closeMenu();

    scene.scene.resume();
    game.sound.resumeAll();

  }

  // RESTART CURRENT LEVEL

  function restartLevel() {

    if (!pausedScene) return;

    if (!window.confirm(
      'Restart this level? Your current level progress will be lost.'
    )) return;

    const scene = pausedScene;

    resumeGame();

    scene.scene.restart();

  }

  // RESTART ENTIRE ADVENTURE

  function restartAdventure() {

    if (!pausedScene) return;

    if (!window.confirm(
      'Restart the entire adventure?'
    )) return;

    const scene = pausedScene;

    resumeGame();
    clearCheckpoint();

    scene.scene.start('OpeningCutscene');
    

  }

  // CREATE MENU BUTTON

  function createButton(label, action) {

    const button = document.createElement('button');

    button.textContent = label;
    button.type = 'button';
    button.className = 'pause-menu-option';

    button.addEventListener('click', action);

    return button;

  }

  // OPEN PAUSE MENU

  function openMenu() {

    if (pausedScene) {
      resumeGame();
      return;
    }

    const activeScenes = game.scene.getScenes(true);

    const currentScene = activeScenes.find(
      scene => scene.yaldaPausable === true
    );

    if (!currentScene) return;

    pausedScene = currentScene;

    currentScene.scene.pause();
    game.sound.pauseAll();

    pauseButton.textContent = '▶ Resume';
    pauseButton.setAttribute('aria-label', 'Resume game');

    // MENU OVERLAY

    overlay = document.createElement('div');
    overlay.id = 'pause-menu-overlay';

    const panel = document.createElement('div');
    panel.id = 'pause-menu-panel';

    const heading = document.createElement('h2');
    heading.textContent = 'Game Paused';

    panel.appendChild(heading);

    panel.appendChild(
      createButton('Resume Game', resumeGame)
    );

    panel.appendChild(
      createButton('Restart Level', restartLevel)
    );

    panel.appendChild(
      createButton('Restart Adventure', restartAdventure)
    );

    panel.appendChild(
      createButton('Save & Exit', () => {

        if (!pausedScene) return;

        const scene = pausedScene;

        if (!saveCheckpoint(scene.sys.settings.key)) {
          window.alert('Unable to save your progress.');
          return;
        }

        resumeGame();

        scene.scene.start('TitleScene');

      })
    );

    overlay.appendChild(panel);

    document.body.appendChild(overlay);

  }

  // TOOLBAR BUTTON

  pauseButton.addEventListener('click', openMenu);

}


// =====================================
// ENABLE PAUSE FOR GAMEPLAY SCENES
// =====================================

export function enablePause(scene) {

  saveCheckpoint(scene.sys.settings.key);

  const pauseButton =
    document.getElementById('pause-button');

  scene.yaldaPausable = true;

  if (pauseButton) {
    pauseButton.hidden = false;
  }

  scene.events.once('shutdown', () => {

    scene.yaldaPausable = false;

    if (pauseButton) {
      pauseButton.hidden = true;
    }

  });

}