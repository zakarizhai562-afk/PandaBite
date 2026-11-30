import { useEffect } from 'react';
import { pauseBackgroundMusic, startBackgroundMusic } from './backgroundMusic';

const GESTURES = ['pointerdown', 'keydown', 'touchstart'];

// Starts the shared BGM when a screen mounts. Playback is attempted right away
// (works when navigation came from a click) and retried on the first gesture
// because browsers block audio before one. Music stops when the screen unmounts.
export function useBackgroundMusic() {
  useEffect(() => {
    startBackgroundMusic();

    const handleGesture = () => startBackgroundMusic();
    GESTURES.forEach((gesture) =>
      window.addEventListener(gesture, handleGesture, { passive: true })
    );

    return () => {
      GESTURES.forEach((gesture) => window.removeEventListener(gesture, handleGesture));
      pauseBackgroundMusic();
    };
  }, []);
}
