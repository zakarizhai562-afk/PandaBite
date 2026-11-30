// Shared background-music track, reused from the Food Rain game's BGM.
// Browsers refuse to play audio before a user gesture, so `startBackgroundMusic`
// can be called from a click handler and safely retried later. Every failure
// is swallowed so a missing file or blocked autoplay never breaks the app.
const BGM_SRC = '/puzzle-classic/sounds/bgm.wav';
const BGM_VOLUME = 0.5;

let bgm = null;

function getBgm() {
  if (bgm) return bgm;
  if (typeof window === 'undefined' || typeof window.Audio !== 'function') return null;

  try {
    bgm = new window.Audio(BGM_SRC);
    bgm.loop = true;
    bgm.volume = BGM_VOLUME;
    bgm.preload = 'auto';
  } catch {
    bgm = null;
  }

  return bgm;
}

// Resolves to true once the track is playing, or false if playback was blocked
// (e.g. no user gesture yet). Callers may ignore the result.
export function startBackgroundMusic() {
  const audio = getBgm();
  if (!audio) return Promise.resolve(false);
  if (!audio.paused) return Promise.resolve(true);

  try {
    const playback = audio.play();
    if (playback && typeof playback.then === 'function') {
      return playback.then(
        () => true,
        () => false
      );
    }
    return Promise.resolve(true);
  } catch {
    // ignore -- autoplay may be blocked until the next user gesture
    return Promise.resolve(false);
  }
}

export function pauseBackgroundMusic() {
  if (!bgm || bgm.paused) return;

  try {
    bgm.pause();
  } catch {
    // ignore -- nothing to pause
  }
}
