import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DOCK, RADIUS, SPACING } from '../theme/tokens';
import { TouchCard } from './TouchCard';

interface BottomDockProps {
  onPressNavigation: () => void;
  onPressPhone: () => void;
  onPressBluetooth: () => void;
  onPressCarSettings: () => void;
  onPressSystemSettings: () => void;
  onPressAppDrawer: () => void;
}

export function BottomDock({
  onPressNavigation,
  onPressPhone,
  onPressBluetooth,
  onPressCarSettings,
  onPressSystemSettings,
  onPressAppDrawer,
}: BottomDockProps) {
  return (
    <View style={styles.dock}>
      <View style={styles.actionsGroup}>
        <TouchCard
          onPress={onPressNavigation}
          style={[styles.actionBtn, styles.navBtn]}
          focusedStyle={styles.btnFocused}
          accessibilityLabel="Open Navigation / Android Auto"
          testID="dock-navigation"
        >
          <View style={[styles.iconCircle, { backgroundColor: 'rgba(52, 211, 153, 0.2)' }]}>
            <Ionicons name="navigate" size={22} color={COLORS.accentEmerald} />
          </View>
          <View style={styles.textWrap}>
            <Text style={styles.actionTitle} numberOfLines={1}>
              Navigation
            </Text>
            <Text style={styles.actionSub} numberOfLines={1}>
              Android Auto
            </Text>
          </View>
        </TouchCard>

        <TouchCard
          onPress={onPressPhone}
          style={styles.actionBtn}
          focusedStyle={styles.btnFocused}
          accessibilityLabel="Open Phone app"
          testID="dock-phone"
        >
          <View style={[styles.iconCircle, { backgroundColor: 'rgba(45, 212, 191, 0.2)' }]}>
            <Ionicons name="call" size={22} color="#2DD4BF" />
          </View>
          <Text style={styles.actionTitle} numberOfLines={1}>
            Phone
          </Text>
        </TouchCard>

        <TouchCard
          onPress={onPressBluetooth}
          style={styles.actionBtn}
          focusedStyle={styles.btnFocused}
          accessibilityLabel="Open Bluetooth Settings"
          testID="dock-bluetooth"
        >
          <View style={[styles.iconCircle, { backgroundColor: 'rgba(56, 189, 248, 0.2)' }]}>
            <Ionicons name="bluetooth" size={22} color={COLORS.accentCyan} />
          </View>
          <Text style={styles.actionTitle} numberOfLines={1}>
            Bluetooth
          </Text>
        </TouchCard>

        <TouchCard
          onPress={onPressCarSettings}
          style={styles.actionBtn}
          focusedStyle={styles.btnFocused}
          accessibilityLabel="Open Car Settings"
          testID="dock-car-settings"
        >
          <View style={[styles.iconCircle, { backgroundColor: 'rgba(251, 191, 36, 0.2)' }]}>
            <Ionicons name="car-sport" size={22} color={COLORS.accentAmber} />
          </View>
          <Text style={styles.actionTitle} numberOfLines={1}>
            Car Settings
          </Text>
        </TouchCard>

        <TouchCard
          onPress={onPressSystemSettings}
          style={styles.actionBtn}
          focusedStyle={styles.btnFocused}
          accessibilityLabel="Open System Settings"
          testID="dock-system-settings"
        >
          <View style={[styles.iconCircle, { backgroundColor: 'rgba(148, 163, 184, 0.2)' }]}>
            <Ionicons name="settings" size={22} color={COLORS.textPrimary} />
          </View>
          <Text style={styles.actionTitle} numberOfLines={1}>
            System
          </Text>
        </TouchCard>
      </View>

      <TouchCard
        onPress={onPressAppDrawer}
        style={styles.drawerBtn}
        focusedStyle={styles.drawerBtnFocused}
        accessibilityLabel="Open App Drawer"
        testID="dock-app-drawer"
      >
        <Ionicons name="apps" size={28} color={COLORS.textPrimary} />
      </TouchCard>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: SPACING.screenX,
    paddingBottom: 14,
    paddingTop: 8,
  },
  actionsGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    height: DOCK.height,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.glass,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  navBtn: {
    borderColor: 'rgba(52, 211, 153, 0.35)',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textWrap: {
    flexShrink: 1,
  },
  actionTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  actionSub: {
    color: COLORS.accentEmerald,
    fontSize: 10.5,
    fontWeight: '600',
  },
  btnFocused: {
    backgroundColor: COLORS.glassStrong,
  },
  drawerBtn: {
    width: DOCK.drawerBtnSize,
    height: DOCK.drawerBtnSize,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderColor: 'rgba(56, 189, 248, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  drawerBtnFocused: {
    backgroundColor: 'rgba(56, 189, 248, 0.32)',
  },
});
