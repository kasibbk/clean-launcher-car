import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FormattedTime } from '../hooks/useClock';
import { COLORS, RADIUS, SPACING } from '../theme/tokens';
import { VehicleDeviceInfo } from '../types/car';
import { TouchCard } from './TouchCard';

interface TopBarProps {
  time: FormattedTime;
  dateLabel: string;
  hasGpsFix: boolean;
  isDemoActive: boolean;
  deviceInfo: VehicleDeviceInfo;
  isNative: boolean;
  isDefaultHome: boolean;
  onPressBluetooth: () => void;
  onPressSetDefault: () => void;
  onPressSettings: () => void;
}

export function TopBar({
  time,
  dateLabel,
  hasGpsFix,
  isDemoActive,
  deviceInfo,
  isNative,
  isDefaultHome,
  onPressBluetooth,
  onPressSetDefault,
  onPressSettings,
}: TopBarProps) {
  const powerLabel =
    deviceInfo.voltageV !== null
      ? `${deviceInfo.voltageV.toFixed(1)}V`
      : deviceInfo.batteryPct !== null
      ? `${deviceInfo.batteryPct}%`
      : '--';

  return (
    <View style={styles.bar}>
      <View style={styles.clockBlock}>
        <View style={styles.timeRow}>
          <Text style={styles.timeDigits}>{time.digits}</Text>
          {time.period ? <Text style={styles.period}>{time.period}</Text> : null}
        </View>
        <Text style={styles.date}>{dateLabel}</Text>
      </View>

      <View style={styles.statusRow}>
        <View style={styles.statusPill}>
          <View
            style={[
              styles.dot,
              {
                backgroundColor: isDemoActive
                  ? COLORS.accentAmber
                  : hasGpsFix
                  ? COLORS.accentEmerald
                  : COLORS.textMuted,
              },
            ]}
          />
          <Text style={styles.statusText}>
            {isDemoActive ? 'SIM GPS' : hasGpsFix ? 'GPS FIX' : 'NO GPS'}
          </Text>
        </View>

        <TouchCard
          onPress={onPressBluetooth}
          style={styles.statusPill}
          focusedStyle={styles.pillFocused}
          accessibilityLabel="Open Bluetooth settings"
          testID="topbar-bluetooth-pill"
        >
          <Ionicons
            name="bluetooth"
            size={13}
            color={deviceInfo.btEnabled ? COLORS.accentCyan : COLORS.textMuted}
          />
          <Text style={styles.statusText} numberOfLines={1}>
            {deviceInfo.btEnabled
              ? deviceInfo.btDeviceName || 'BT On'
              : 'BT Off'}
          </Text>
        </TouchCard>

        <View style={styles.statusPill}>
          <Ionicons
            name={deviceInfo.isCharging ? 'flash' : 'battery-half'}
            size={13}
            color={deviceInfo.isCharging ? COLORS.accentEmerald : COLORS.textSecondary}
          />
          <Text style={styles.statusText}>{powerLabel}</Text>
        </View>

        {isNative && !isDefaultHome ? (
          <TouchCard
            onPress={onPressSetDefault}
            style={styles.defaultBtn}
            focusedStyle={styles.pillFocused}
            accessibilityLabel="Set as default home launcher"
          >
            <Ionicons name="home-outline" size={13} color={COLORS.accentCyan} />
            <Text style={styles.defaultBtnText}>Set Default</Text>
          </TouchCard>
        ) : null}

        <TouchCard
          onPress={onPressSettings}
          style={styles.iconBtn}
          focusedStyle={styles.pillFocused}
          accessibilityLabel="Open launcher settings"
          testID="topbar-settings-btn"
        >
          <Ionicons name="settings-outline" size={18} color={COLORS.textPrimary} />
        </TouchCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.screenX,
    paddingTop: SPACING.screenY,
    paddingBottom: 6,
  },
  clockBlock: {
    justifyContent: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  timeDigits: {
    color: COLORS.textPrimary,
    fontSize: 42,
    fontWeight: '300',
    letterSpacing: -1.6,
    lineHeight: 46,
    fontVariant: ['tabular-nums'],
  },
  period: {
    color: COLORS.accentCyan,
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 5,
    marginBottom: 7,
  },
  date: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    maxWidth: 150,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  defaultBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
    borderColor: 'rgba(56, 189, 248, 0.42)',
  },
  defaultBtnText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillFocused: {
    backgroundColor: COLORS.glassStrong,
  },
});
