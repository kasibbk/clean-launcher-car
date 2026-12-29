import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { CarAppItem, CarTelemetry, VehicleDeviceInfo } from '../types/car';
import { TouchCard } from './TouchCard';

interface CarSettingsModalProps {
  visible: boolean;
  telemetry: CarTelemetry;
  deviceInfo: VehicleDeviceInfo;
  apps: CarAppItem[];
  boundPackage: string | null;
  onBindPackage: (pkg: string | null) => void;
  onOpenSystemSettings: () => void;
  onClose: () => void;
}

export function CarSettingsModal({
  visible,
  telemetry,
  deviceInfo,
  apps,
  boundPackage,
  onBindPackage,
  onOpenSystemSettings,
  onClose,
}: CarSettingsModalProps) {
  const carCandidates = apps.filter((a) => a.category === 'car');
  const displayApps = carCandidates.length > 0 ? carCandidates : apps.slice(0, 8);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.panel} onPress={() => {}}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons name="car-sport" size={20} color={COLORS.accentAmber} />
              <Text style={styles.title}>Car Settings & Head Unit</Text>
            </View>
            <TouchCard onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textPrimary} />
            </TouchCard>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <View style={styles.infoGrid}>
              <View style={styles.infoTile}>
                <Text style={styles.infoLabel}>VOLTAGE</Text>
                <Text style={styles.infoValue}>
                  {deviceInfo.voltageV !== null ? `${deviceInfo.voltageV.toFixed(1)} V` : '--'}
                </Text>
              </View>
              <View style={styles.infoTile}>
                <Text style={styles.infoLabel}>TEMP</Text>
                <Text style={styles.infoValue}>
                  {deviceInfo.tempC !== null ? `${Math.round(deviceInfo.tempC)}°C` : '--'}
                </Text>
              </View>
              <View style={styles.infoTile}>
                <Text style={styles.infoLabel}>BLUETOOTH</Text>
                <Text style={styles.infoValue}>
                  {deviceInfo.btEnabled ? deviceInfo.btDeviceName || 'On' : 'Off'}
                </Text>
              </View>
              <View style={styles.infoTile}>
                <Text style={styles.infoLabel}>GPS ACCURACY</Text>
                <Text style={styles.infoValue}>
                  {telemetry.accuracyM !== null ? `±${Math.round(telemetry.accuracyM)} m` : '--'}
                </Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>BIND OEM CAR SETTINGS APP</Text>
            <Text style={styles.helper}>
              No factory Car Settings app was auto-detected. Choose your head unit&apos;s vehicle/MCU settings app below:
            </Text>

            <View style={styles.appList}>
              {displayApps.map((app) => {
                const selected = boundPackage === app.packageName;
                return (
                  <TouchCard
                    key={app.packageName}
                    onPress={() => {
                      onBindPackage(app.packageName);
                      onClose();
                    }}
                    style={[styles.appRow, selected && styles.appRowSelected]}
                  >
                    <Ionicons
                      name={(app.fallbackIcon || 'car-sport') as any}
                      size={18}
                      color={selected ? COLORS.accentAmber : COLORS.textSecondary}
                    />
                    <View style={styles.appMeta}>
                      <Text style={styles.appName}>{app.name}</Text>
                      <Text style={styles.appPkg}>{app.packageName}</Text>
                    </View>
                    {selected ? (
                      <Ionicons name="checkmark-circle" size={18} color={COLORS.accentAmber} />
                    ) : null}
                  </TouchCard>
                );
              })}
            </View>

            <TouchCard
              onPress={() => {
                onOpenSystemSettings();
                onClose();
              }}
              style={styles.sysBtn}
            >
              <Ionicons name="settings-outline" size={18} color={COLORS.textPrimary} />
              <Text style={styles.sysBtnText}>Open Android System Settings</Text>
            </TouchCard>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 7, 12, 0.80)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  panel: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '86%',
    borderRadius: RADIUS.xl,
    backgroundColor: '#101622',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: '600',
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 10,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  infoTile: {
    flex: 1,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.045)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 10,
  },
  infoLabel: {
    color: COLORS.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  infoValue: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  sectionLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: 8,
  },
  helper: {
    color: COLORS.textSecondary,
    fontSize: 12.5,
    lineHeight: 17,
  },
  appList: {
    gap: 6,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.045)',
  },
  appRowSelected: {
    borderColor: 'rgba(251, 191, 36, 0.5)',
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
  },
  appMeta: {
    flex: 1,
  },
  appName: {
    color: COLORS.textPrimary,
    fontSize: 13.5,
    fontWeight: '600',
  },
  appPkg: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  sysBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    marginTop: 6,
  },
  sysBtnText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
});
