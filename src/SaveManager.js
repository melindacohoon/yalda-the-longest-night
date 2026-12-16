// =====================================
// YALDA CHECKPOINT SAVE SYSTEM
// =====================================

const SAVE_KEY = 'yalda-game-checkpoint';

// SAVE CURRENT LEVEL

export function saveCheckpoint(sceneKey) {

  try {
    localStorage.setItem(SAVE_KEY, sceneKey);
    return true;
  } catch {
    return false;
  }

}

// GET SAVED LEVEL

export function getCheckpoint() {

  try {
    return localStorage.getItem(SAVE_KEY);
  } catch {
    return null;
  }

}

// CHECK FOR SAVED GAME

export function hasCheckpoint() {

  return getCheckpoint() !== null;

}

// CLEAR SAVED GAME

export function clearCheckpoint() {

  try {
    localStorage.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }

}