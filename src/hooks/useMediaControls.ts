import { useCallback, useState } from 'react';
import { DEMO_MEDIA_QUEUE } from '../data/fallbackData';
import {
  isNativeCarLauncherAvailable,
  sendMediaKey,
  toggleNativeMute,
} from '../services/nativeCarLauncher';

export function useMediaControls() {
  const isNative = isNativeCarLauncherAvailable();
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const currentTrack = DEMO_MEDIA_QUEUE[trackIndex % DEMO_MEDIA_QUEUE.length];

  const playPause = useCallback(async () => {
    setIsPlaying((prev) => !prev);
    if (isNative) {
      await sendMediaKey('PLAY_PAUSE');
    }
  }, [isNative]);

  const next = useCallback(async () => {
    setTrackIndex((prev) => (prev + 1) % DEMO_MEDIA_QUEUE.length);
    setIsPlaying(true);
    if (isNative) {
      await sendMediaKey('NEXT');
    }
  }, [isNative]);

  const previous = useCallback(async () => {
    setTrackIndex((prev) => (prev - 1 + DEMO_MEDIA_QUEUE.length) % DEMO_MEDIA_QUEUE.length);
    setIsPlaying(true);
    if (isNative) {
      await sendMediaKey('PREVIOUS');
    }
  }, [isNative]);

  const toggleMute = useCallback(async () => {
    if (isNative) {
      const muted = await toggleNativeMute();
      if (muted !== null) {
        setIsMuted(muted);
        return;
      }
    }
    setIsMuted((prev) => !prev);
  }, [isNative]);

  return {
    currentTrack,
    isPlaying,
    isMuted,
    isNative,
    playPause,
    next,
    previous,
    toggleMute,
  };
}
