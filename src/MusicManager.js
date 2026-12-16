const FADE_DURATION = 3000;

const activeFades = new WeakMap();

// Cancel any existing fade on a sound
function cancelFade(sound) {
  const frame = activeFades.get(sound);

  if (frame !== undefined) {
    cancelAnimationFrame(frame);
    activeFades.delete(sound);
  }
}

// Safely stop and destroy a sound
function destroySound(sound) {
  if (!sound) return;

  cancelFade(sound);

  if (!sound.manager || sound.pendingRemove) return;

  sound.stop();
  sound.destroy();
}

// Fade audio independently of Phaser scene transitions
function fadeSound(sound, targetVolume, onComplete) {

  cancelFade(sound);

  if (!sound.manager || sound.pendingRemove) return;

  const startVolume = sound.volume;
  const startTime = performance.now();

  function update(now) {

    if (!sound.manager || sound.pendingRemove) {
      activeFades.delete(sound);
      return;
    }

    const progress = Math.min(
      (now - startTime) / FADE_DURATION,
      1
    );

    // Smooth sine easing
    const eased =
      (1 - Math.cos(Math.PI * progress)) / 2;

    sound.setVolume(
      startVolume +
      (targetVolume - startVolume) * eased
    );

    if (progress < 1) {

      activeFades.set(
        sound,
        requestAnimationFrame(update)
      );

    } else {

      activeFades.delete(sound);

      if (onComplete) onComplete();
    }
  }

  activeFades.set(
    sound,
    requestAnimationFrame(update)
  );
}

// PLAY AND CROSSFADE MUSIC
export function playMusic(
  scene,
  key,
  volume = 0.3,
  loop = true
) {

  const game = scene.game;

  // Keep the same track without restarting
  if (
    game.currentMusic &&
    game.currentMusic.manager &&
    !game.currentMusic.pendingRemove &&
    game.currentMusicKey === key &&
    game.currentMusic.isPlaying
  ) {

    fadeSound(game.currentMusic, volume);
    return;
  }

  // Fade out the previous track
  if (game.currentMusic) {

    const oldMusic = game.currentMusic;

    fadeSound(oldMusic, 0, () => {
      destroySound(oldMusic);
    });
  }

  // Create the new track
  const newMusic = scene.sound.add(key, {
    volume: 0,
    loop: loop
  });

  game.currentMusic = newMusic;
  game.currentMusicKey = key;

  newMusic.play({ loop: loop });

  // Fade in the new track
  fadeSound(newMusic, volume);
}

// STOP MUSIC SAFELY
export function stopMusic(scene) {

  const game = scene.game;

  if (game.currentMusic) {

    destroySound(game.currentMusic);

    game.currentMusic = null;
    game.currentMusicKey = null;
  }
}