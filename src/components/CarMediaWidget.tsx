import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { CarAppItem, MediaTrack } from '../types/car';
import { TouchCard } from './TouchCard';

interface CarMediaWidgetProps {
  track: MediaTrack;
  isPlaying: boolean;
  isMuted: boolean;
  isNativeMedia: boolean;
  pinnedApps: CarAppItem[];
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleMute: () => void;
  onPressApp: (app: CarAppItem) => void;
  onLongPressApp: (app: CarAppItem) => void;
}

export function CarMediaWidget({
  track,
  isPlaying,
  isMuted,
  isNativeMedia,
  pinnedApps,
  onPlayPause,
  onPrevious,
  onNext,
  onToggleMute,
  onPressApp,
  onLongPressApp,
}: CarMediaWidgetProps) {
  return (
    <View style={styles.col}>
      <View style={styles.mediaCard}>
        <View style={styles.headerRow}>
          <Ionicons name="musical-notes-outline" size={14} color={track.accentColor} />
          <Text style={styles.eyebrow}>MEDIA</Text>
        </View>

        <View style={styles.nowPlaying}>
          <View
            style={[
              styles.artBadge,
              {
                backgroundColor: `${track.accentColor}26`,
                borderColor: `${track.accentColor}55`,
              },
            ]}
          >
            <Ionicons
              name={isPlaying ? 'musical-notes' : 'pause'}
              size={26}
              color={track.accentColor}
            />
          </View>
          <View style={styles.trackInfo}>
            <Text style={styles.trackTitle} numberOfLines={1}>
              {track.title}
            </Text>
            <Text style={styles.trackArtist} numberOfLines={1}>
              {track.artist} · {isNativeMedia ? 'Head Unit Audio' : track.sourceApp}
            </Text>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <TouchCard
            onPress={onPrevious}
            style={styles.ctrlBtn}
            focusedStyle={styles.btnFocused}
            accessibilityLabel="Previous track"
          >
            <Ionicons name="play-skip-back" size={20} color={COLORS.textPrimary} />
          </TouchCard>

          <TouchCard
            onPress={onPlayPause}
            style={styles.playBtn}
            focusedStyle={styles.playBtnFocused}
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={24}
              color={COLORS.background}
            />
          </TouchCard>

          <TouchCard
            onPress={onNext}
            style={styles.ctrlBtn}
            focusedStyle={styles.btnFocused}
            accessibilityLabel="Next track"
          >
            <Ionicons name="play-skip-forward" size={20} color={COLORS.textPrimary} />
          </TouchCard>

          <TouchCard
            onPress={onToggleMute}
            style={styles.muteBtn}
            focusedStyle={styles.btnFocused}
            accessibilityLabel={isMuted ? 'Unmute' : 'Mute'}
          >
            <Ionicons
              name={isMuted ? 'volume-mute' : 'volume-high'}
              size={20}
              color={isMuted ? COLORS.accentCrimson : COLORS.textSecondary}
            />
          </TouchCard>
        </View>
      </View>

      <View style={styles.quickCard}>
        <View style={styles.quickHeader}>
          <Text style={styles.eyebrow}>QUICK APPS</Text>
          <Text style={styles.quickHint}>Hold to unpin</Text>
        </View>

        {pinnedApps.length === 0 ? (
          <View style={styles.emptyQuick}>
            <Text style={styles.emptyQuickText}>
              Hold any app in App Drawer to pin
            </Text>
          </View>
        ) : (
          <View style={styles.quickGrid}>
            {pinnedApps.map((app) => (
              <TouchCard
                key={app.packageName}
                onPress={() => onPressApp(app)}
                onLongPress={() => onLongPressApp(app)}
                style={styles.quickTile}
                focusedStyle={styles.btnFocused}
                accessibilityLabel={`Open ${app.name}`}
              >
                <View
                  style={[
                    styles.quickIconWrap,
                    { backgroundColor: `${app.accentColor}26` },
                  ]}
                >
                  {app.icon ? (
                    <Image source={{ uri: app.icon }} style={styles.quickIconImg} />
                  ) : (
                    <Ionicons
                      name={(app.fallbackIcon || 'apps') as any}
                      size={22}
                      color={app.accentColor}
                    />
                  )}
                </View>
                <Text style={styles.quickLabel} numberOfLines={1}>
                  {app.name}
                </Text>
              </TouchCard>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  col: {
    flex: 1,
    gap: 12,
  },
  mediaCard: {
    flex: 1.15,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eyebrow: {
    color: COLORS.textMuted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  nowPlaying: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  artBadge: {
    width: 58,
    height: 58,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  trackInfo: {
    flex: 1,
    minWidth: 0,
  },
  trackTitle: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: '600',
  },
  trackArtist: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  ctrlBtn: {
    flex: 1,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    flex: 1.4,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnFocused: {
    backgroundColor: COLORS.accentCyan,
  },
  muteBtn: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnFocused: {
    backgroundColor: COLORS.glassStrong,
  },
  quickCard: {
    flex: 0.95,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  quickHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quickHint: {
    color: COLORS.textMuted,
    fontSize: 10,
  },
  quickGrid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  quickTile: {
    flex: 1,
    maxWidth: 128,
    height: 88,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.045)',
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  quickIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickIconImg: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  quickLabel: {
    color: COLORS.textPrimary,
    fontSize: 11.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyQuick: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyQuickText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
});
