import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { DEMO_MEDIA_QUEUE } from '../data/fallbackData';
import {
  getNowPlaying,
  isNativeCarLauncherAvailable,
  openNotificationListenerSettings,
  sendMediaKey,
  startMediaSessionTracking,
  stopMediaSessionTracking,
  subscribeMediaSession,
  toggleNativeMute,
} from '../services/nativeCarLauncher';
import { COLORS } from '../theme/tokens';
import { MediaTrack, NowPlayingState } from '../types/car';

function mapSnapshotToTrack(snapshot: NowPlayingState): MediaTrack | null {
  if (!snapshot.hasPermission || !snapshot.hasActiveSession) return null;
  if (!snapshot.title && !snapshot.sourceApp) return null;
  return {
    id: `${snapshot.packageName ?? 'media'}:${snapshot.title ?? 'session'}`,
    title: snapshot.title || snapshot.sourceApp || 'Playing Audio',
    artist: snapshot.artist || snapshot.album || snapshot.sourceApp || 'Active Player',
    sourceApp: snapshot.sourceApp || 'Head Unit Audio',
    accentColor: COLORS.accentCyan,
    artwork: snapshot.artwork ?? undefined,
    packageName: snapshot.packageName ?? undefined,
  };
}

export function useMediaControls() {
  const isNative = isNativeCarLauncherAvailable();
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!isNative);
  const [isMuted, setIsMuted] = useState(false);

  const [hasMediaAccess, setHasMediaAccess] = useState(!isNative);
  const [hasActiveSession, setHasActiveSession] = useState(!isNative);
  const [liveTrack, setLiveTrack] = useState<MediaTrack | null>(null);

  const applySnapshot = useCallback((snapshot: NowPlayingState | null) => {
    if (!snapshot) return;
    setHasMediaAccess(snapshot.hasPermission);
    setHasActiveSession(snapshot.hasActiveSession);
    setIsPlaying(snapshot.isPlaying);
    setLiveTrack(mapSnapshotToTrack(snapshot));
  }, []);

  useEffect(() => {
    if (!isNative) return;

    const unsubscribe = subscribeMediaSession(applySnapshot);
    startMediaSessionTracking();
    getNowPlaying().then(applySnapshot);

    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        startMediaSessionTracking();
        getNowPlaying().then(applySnapshot);
      }
    });

    return () => {
      unsubscribe();
      appStateSub.remove();
      stopMediaSessionTracking();
    };
  }, [isNative, applySnapshot]);

  const currentTrack = isNative
    ? liveTrack
    : DEMO_MEDIA_QUEUE[trackIndex % DEMO_MEDIA_QUEUE.length];

  const openMediaAccessSettings = useCallback(async () => {
    if (!isNative) return;
    await openNotificationListenerSettings();
  }, [isNative]);

  const playPause = useCallback(async () => {
    setIsPlaying((prev) => !prev);
    if (isNative) {
      await sendMediaKey('PLAY_PAUSE');
      setTimeout(() => {
        getNowPlaying().then(applySnapshot);
      }, 250);
    }
  }, [isNative, applySnapshot]);

  const next = useCallback(async () => {
    if (isNative) {
      await sendMediaKey('NEXT');
      setTimeout(() => {
        getNowPlaying().then(applySnapshot);
      }, 350);
      return;
    }
    setTrackIndex((prev) => (prev + 1) % DEMO_MEDIA_QUEUE.length);
    setIsPlaying(true);
  }, [isNative, applySnapshot]);

  const previous = useCallback(async () => {
    if (isNative) {
      await sendMediaKey('PREVIOUS');
      setTimeout(() => {
        getNowPlaying().then(applySnapshot);
      }, 350);
      return;
    }
    setTrackIndex((prev) => (prev - 1 + DEMO_MEDIA_QUEUE.length) % DEMO_MEDIA_QUEUE.length);
    setIsPlaying(true);
  }, [isNative, applySnapshot]);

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
    hasMediaAccess,
    hasActiveSession,
    openMediaAccessSettings,
    playPause,
    next,
    previous,
    toggleMute,
  };
}
