import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, DAY_GRADIENTS } from '../theme/tokens';
import { DayPeriod } from '../types/car';

interface CockpitBackgroundProps {
  dayPeriod: DayPeriod;
  accentColor?: string;
  backgroundImageUri?: string | null;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(56, 189, 248, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(56, 189, 248, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function CockpitBackground({
  dayPeriod,
  accentColor,
  backgroundImageUri,
}: CockpitBackgroundProps) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [backgroundImageUri]);

  const showWallpaper = Boolean(backgroundImageUri && !imageError);
  const glow = accentColor ?? COLORS.accentCyan;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {showWallpaper ? (
        <>
          <Image
            source={{ uri: backgroundImageUri as string }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
          <View style={[StyleSheet.absoluteFill, styles.veil]} />
        </>
      ) : (
        <>
          <LinearGradient
            colors={DAY_GRADIENTS[dayPeriod]}
            locations={[0, 0.55, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[hexToRgba(glow, 0.16), 'transparent']}
            locations={[0, 0.65]}
            start={{ x: 0.1, y: 0.4 }}
            end={{ x: 0.8, y: 0.9 }}
            style={StyleSheet.absoluteFill}
          />
        </>
      )}

      <LinearGradient
        colors={['rgba(4, 6, 10, 0.88)', 'rgba(4, 6, 10, 0.42)', 'rgba(4, 6, 10, 0)']}
        locations={[0, 0.55, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.topShadow}
      />
      <LinearGradient
        colors={['rgba(4, 6, 10, 0)', 'rgba(4, 6, 10, 0.55)', 'rgba(4, 6, 10, 0.94)']}
        locations={[0, 0.45, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.bottomShadow}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  veil: {
    backgroundColor: 'rgba(5, 8, 13, 0.30)',
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 170,
  },
  bottomShadow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 190,
  },
});
