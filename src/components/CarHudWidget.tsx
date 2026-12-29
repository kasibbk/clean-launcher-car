import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { CarTelemetry, SpeedUnit, VehicleDeviceInfo } from '../types/car';
import {
  bearingToCardinal,
  convertSpeed,
  formatAltitude,
  formatDistance,
  formatDriveDuration,
  getSpeedAccentColor,
} from '../utils/telemetry';
import { TouchCard } from './TouchCard';

interface CarHudWidgetProps {
  telemetry: CarTelemetry;
  deviceInfo: VehicleDeviceInfo;
  speedUnit: SpeedUnit;
  tripDistanceKm: number;
  driveSeconds: number;
  avgSpeedKmh: number;
  isDemoActive: boolean;
  onToggleSpeedUnit: () => void;
  onToggleDemoMode: () => void;
  onResetTrip: () => void;
}

export function CarHudWidget({
  telemetry,
  deviceInfo,
  speedUnit,
  tripDistanceKm,
  driveSeconds,
  avgSpeedKmh,
  isDemoActive,
  onToggleSpeedUnit,
  onToggleDemoMode,
  onResetTrip,
}: CarHudWidgetProps) {
  const speedValue = convertSpeed(telemetry.speedMps, speedUnit);
  const speedKmh = convertSpeed(telemetry.speedMps, 'kmh');
  const speedAccent = getSpeedAccentColor(speedKmh);
  const speedBarRatio = Math.min(1, speedKmh / 160);
  const cardinal = bearingToCardinal(telemetry.bearingDeg);
  const headingDeg =
    telemetry.bearingDeg !== null ? `${Math.round(telemetry.bearingDeg)}°` : '--';
  const avgValue =
    speedUnit === 'mph'
      ? `${Math.round(avgSpeedKmh * 0.621371)} mph`
      : `${Math.round(avgSpeedKmh)} km/h`;

  const powerValue =
    deviceInfo.voltageV !== null
      ? `${deviceInfo.voltageV.toFixed(1)}V`
      : deviceInfo.batteryPct !== null
      ? `${deviceInfo.batteryPct}%`
      : '--';
  const tempLabel =
    deviceInfo.tempC !== null ? `${Math.round(deviceInfo.tempC)}°C` : 'Head Unit';

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.eyebrowGroup}>
          <Ionicons name="speedometer-outline" size={14} color={speedAccent} />
          <Text style={styles.eyebrow}>CAR HUD</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchCard
            onPress={onToggleDemoMode}
            style={[styles.miniPill, isDemoActive && styles.demoPillActive]}
            focusedStyle={styles.pillFocused}
            accessibilityLabel="Toggle demo drive mode"
          >
            <Text style={[styles.miniPillText, isDemoActive && { color: COLORS.accentAmber }]}>
              {isDemoActive ? 'DEMO DRIVE' : 'GPS LIVE'}
            </Text>
          </TouchCard>

          <TouchCard
            onPress={onResetTrip}
            style={styles.miniPill}
            focusedStyle={styles.pillFocused}
            accessibilityLabel="Reset trip odometer"
          >
            <Ionicons name="refresh" size={12} color={COLORS.textSecondary} />
            <Text style={styles.miniPillText}>Reset Trip</Text>
          </TouchCard>
        </View>
      </View>

      <View style={styles.speedHero}>
        <TouchCard
          onPress={onToggleSpeedUnit}
          style={styles.speedTap}
          accessibilityLabel={`Speed ${speedValue} ${speedUnit}. Tap to switch unit.`}
          testID="hud-speed-value"
        >
          <View style={styles.speedRow}>
            <Text style={[styles.speedDigits, { color: COLORS.textPrimary }]}>
              {speedValue}
            </Text>
            <View style={styles.unitCol}>
              <Text style={[styles.unitText, { color: speedAccent }]}>
                {speedUnit === 'kmh' ? 'KM/H' : 'MPH'}
              </Text>
              <Text style={styles.unitHint}>TAP UNIT</Text>
            </View>
          </View>
        </TouchCard>

        <View style={styles.headingCard}>
          <Ionicons name="compass-outline" size={20} color={COLORS.accentCyan} />
          <Text style={styles.cardinalText}>{cardinal}</Text>
          <Text style={styles.headingDeg}>{headingDeg}</Text>
        </View>
      </View>

      <View style={styles.speedBarTrack}>
        <View
          style={[
            styles.speedBarFill,
            {
              width: `${Math.round(speedBarRatio * 100)}%`,
              backgroundColor: speedAccent,
            },
          ]}
        />
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statTile}>
          <Text style={styles.statLabel}>TRIP</Text>
          <Text style={styles.statValue}>
            {formatDistance(tripDistanceKm, speedUnit)}
          </Text>
        </View>

        <View style={styles.statTile}>
          <Text style={styles.statLabel}>TIME · AVG</Text>
          <Text style={styles.statValue}>
            {formatDriveDuration(driveSeconds)}
          </Text>
          <Text style={styles.statSub}>{avgValue}</Text>
        </View>

        <View style={styles.statTile}>
          <Text style={styles.statLabel}>ALTITUDE</Text>
          <Text style={styles.statValue}>
            {formatAltitude(telemetry.altitudeM, speedUnit)}
          </Text>
        </View>

        <View style={styles.statTile}>
          <Text style={styles.statLabel}>POWER</Text>
          <Text style={styles.statValue}>{powerValue}</Text>
          <Text style={styles.statSub}>{tempLabel}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1.25,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrowGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eyebrow: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  demoPillActive: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderColor: 'rgba(251, 191, 36, 0.4)',
  },
  miniPillText: {
    color: COLORS.textSecondary,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  pillFocused: {
    backgroundColor: COLORS.glassStrong,
  },
  speedHero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  speedTap: {
    borderWidth: 0,
    borderRadius: RADIUS.md,
    paddingRight: 8,
  },
  speedRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  speedDigits: {
    fontSize: 72,
    fontWeight: '300',
    letterSpacing: -3,
    lineHeight: 76,
    fontVariant: ['tabular-nums'],
  },
  unitCol: {
    marginLeft: 10,
    marginBottom: 14,
  },
  unitText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  unitHint: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  headingCard: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  cardinalText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  headingDeg: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  speedBarTrack: {
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    overflow: 'hidden',
    marginVertical: 8,
  },
  speedBarFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statTile: {
    flex: 1,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.045)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  statSub: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
});
