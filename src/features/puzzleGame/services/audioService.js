// Sound migrated from the Python reference (old/game/settings.py + main.py's
// start_background_music/load_sound_effect/play_sound). Same files, same
// volumes (bgm 0.5, sfx 0.7). A missing file or a browser that blocks
// autoplay before a user gesture must never crash the game -- every call
// here is wrapped so playback failures are silently ignored, same as the
// Python version's `except pygame.error: return None` fallback.
//
// BGM is delegated to the shared app-wide track (core/audio/backgroundMusic)
// so the music that starts on /home keeps playing uninterrupted on /puzzle
// instead of waiting for a puzzle interaction -- and so the two screens never
// play two copies of bgm.wav at the same time.
import { pauseBackgroundMusic, startBackgroundMusic } from '../../../core/audio/backgroundMusic';

const SOUNDS_BASE = '/puzzle-classic/sounds';
const SFX_VOLUME = 0.7;

function createAudio(filename, { loop = false, volume = SFX_VOLUME } = {}) {
  try {
    const audio = new Audio(`${SOUNDS_BASE}/${filename}`);
    audio.loop = loop;
    audio.volume = volume;
    return audio;
  } catch {
    return null;
  }
}

function safePlay(audio) {
  if (!audio) return;
  try {
    audio.currentTime = 0;
    const result = audio.play();
    if (result && typeof result.catch === 'function') {
      result.catch(() => {});
    }
  } catch {
    // ignore -- e.g. blocked by the browser's autoplay policy
  }
}

export function createAudioController() {
  const sfxCorrect = createAudio('catch_correct.wav');
  const sfxWrong = createAudio('catch_wrong.wav');
  const sfxLevelComplete = createAudio('level_complete.wav');
  const sfxClick = createAudio('click.wav');

  // Only becomes true once the shared track has actually started playing, so
  // a blocked autoplay attempt can still be retried on the next gesture.
  let bgmStarted = false;

  return {
    // Safe to call repeatedly: the shared BGM either keeps playing or is
    // retried, and the flag is only latched on a successful start.
    startBgmOnce() {
      if (bgmStarted) return;
      startBackgroundMusic().then((playing) => {
        if (playing) bgmStarted = true;
      });
    },
    pauseBgm() {
      pauseBackgroundMusic();
    },
    resumeBgm() {
      if (bgmStarted) startBackgroundMusic();
    },
    playCorrect: () => safePlay(sfxCorrect),
    playWrong: () => safePlay(sfxWrong),
    playLevelComplete: () => safePlay(sfxLevelComplete),
    playClick: () => safePlay(sfxClick),
  };
}
