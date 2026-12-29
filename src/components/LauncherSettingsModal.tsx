import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WALLPAPER_PRESETS } from '../data/fallbackData';
import { COLORS, RADIUS } from '../theme/tokens';
import { CarLauncherSettings } from '../types/car';
import { TouchCard } from './TouchCard';

interface LauncherSettingsModalProps {
  visible: boolean;
  settings: CarLauncherSettings;
  isNative: boolean;
  isDefaultHome: boolean;
  hasMediaAccess: boolean;
  onUpdateSettings: (patch: Partial<CarLauncherSettings>) => void;
  onPickBackgroundImage: () => void;
  onOpenSystemSettings: () => void;
  onOpenMediaAccessSettings: () => void;
  onRequestDefaultLauncher: () => void;
  onRefreshApps: () => void;
  onClose: () => void;
}

export function LauncherSettingsModal({
  visible,
  settings,
  isNative,
  isDefaultHome,
  hasMediaAccess,
  onUpdateSettings,
  onPickBackgroundImage,
  onOpenSystemSettings,
  onOpenMediaAccessSettings,
  onRequestDefaultLauncher,
  onRefreshApps,
  onClose,
}: LauncherSettingsModalProps) {
  const [urlDraft, setUrlDraft] = useState('');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.panel} onPress={() => {}}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons name="options-outline" size={20} color={COLORS.accentCyan} />
              <Text style={styles.title}>Launcher Settings</Text>
            </View>
            <TouchCard onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textPrimary} />
            </TouchCard>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {isNative ? (
              <View style={styles.topRow}>
                <TouchCard
                  onPress={() => {
                    onOpenSystemSettings();
                    onClose();
                  }}
                  style={[styles.topActionBtn, styles.accentBtn]}
                >
                  <Ionicons name="settings-outline" size={17} color={COLORS.accentCyan} />
                  <Text style={styles.topActionText}>Android System Settings</Text>
                </TouchCard>

                <TouchCard
                  onPress={() => {
                    onRequestDefaultLauncher();
                    onClose();
                  }}
                  style={[styles.topActionBtn, !isDefaultHome && styles.accentBtn]}
                >
                  <Ionicons
                    name={isDefaultHome ? 'checkmark-circle' : 'home-outline'}
                    size={17}
                    color={isDefaultHome ? COLORS.accentEmerald : COLORS.accentCyan}
                  />
                  <Text style={styles.topActionText}>
                    {isDefaultHome ? 'Default Home Screen' : 'Set as Default Home'}
                  </Text>
                </TouchCard>

                <TouchCard
                  onPress={() => {
                    onOpenMediaAccessSettings();
                    onClose();
                  }}
                  style={[styles.topActionBtn, !hasMediaAccess && styles.accentBtn]}
                >
                  <Ionicons
                    name={hasMediaAccess ? 'checkmark-circle' : 'musical-notes-outline'}
                    size={17}
                    color={hasMediaAccess ? COLORS.accentEmerald : COLORS.accentAmber}
                  />
                  <Text style={styles.topActionText}>
                    {hasMediaAccess ? 'Live Media Access On' : 'Enable Live Media Access'}
                  </Text>
                </TouchCard>
              </View>
            ) : null}

            <Text style={styles.sectionLabel}>HUD & CLOCK</Text>
            <View style={styles.toggleRow}>
              <TouchCard
                onPress={() =>
                  onUpdateSettings({
                    speedUnit: settings.speedUnit === 'kmh' ? 'mph' : 'kmh',
                  })
                }
                style={styles.toggleCard}
              >
                <Text style={styles.toggleLabel}>Speed Unit</Text>
                <Text style={styles.toggleValue}>
                  {settings.speedUnit === 'kmh' ? 'km/h' : 'mph'}
                </Text>
              </TouchCard>

              <TouchCard
                onPress={() => onUpdateSettings({ use24Hour: !settings.use24Hour })}
                style={styles.toggleCard}
              >
                <Text style={styles.toggleLabel}>Clock Format</Text>
                <Text style={styles.toggleValue}>
                  {settings.use24Hour ? '24-Hour' : '12-Hour'}
                </Text>
              </TouchCard>

              <TouchCard
                onPress={() =>
                  onUpdateSettings({ demoDriveMode: !settings.demoDriveMode })
                }
                style={styles.toggleCard}
              >
                <Text style={styles.toggleLabel}>Demo Drive</Text>
                <Text style={styles.toggleValue}>
                  {settings.demoDriveMode ? 'On' : 'Off'}
                </Text>
              </TouchCard>
            </View>

            <Text style={styles.sectionLabel}>BACKGROUND WALLPAPER</Text>
            <View style={styles.presetGrid}>
              {WALLPAPER_PRESETS.map((preset) => {
                const active = settings.backgroundImageUri === preset.uri;
                return (
                  <TouchCard
                    key={preset.id}
                    onPress={() => onUpdateSettings({ backgroundImageUri: preset.uri })}
                    style={[styles.presetPill, active && styles.presetActive]}
                  >
                    <View
                      style={[styles.swatchDot, { backgroundColor: preset.previewColor }]}
                    />
                    <Text style={[styles.presetText, active && styles.presetTextActive]}>
                      {preset.label}
                    </Text>
                  </TouchCard>
                );
              })}
            </View>

            <View style={styles.topRow}>
              <TouchCard
                onPress={onPickBackgroundImage}
                style={[styles.topActionBtn, styles.accentBtn]}
              >
                <Ionicons name="image-outline" size={17} color={COLORS.accentCyan} />
                <Text style={styles.topActionText}>Choose Image File</Text>
              </TouchCard>
              {settings.backgroundImageUri ? (
                <TouchCard
                  onPress={() => onUpdateSettings({ backgroundImageUri: null })}
                  style={styles.topActionBtn}
                >
                  <Ionicons name="refresh-outline" size={17} color={COLORS.textSecondary} />
                  <Text style={styles.topActionText}>Reset to Ambient</Text>
                </TouchCard>
              ) : null}
            </View>

            <View style={styles.urlRow}>
              <TextInput
                value={urlDraft}
                onChangeText={setUrlDraft}
                placeholder="Paste wallpaper image URL (https://...)"
                placeholderTextColor={COLORS.textMuted}
                style={styles.input}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchCard
                onPress={() => {
                  const trimmed = urlDraft.trim();
                  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
                    onUpdateSettings({ backgroundImageUri: trimmed });
                    setUrlDraft('');
                  }
                }}
                style={styles.applyBtn}
              >
                <Text style={styles.applyBtnText}>Apply URL</Text>
              </TouchCard>
            </View>

            <Text style={styles.sectionLabel}>DOCK APP BINDINGS</Text>
            <View style={styles.bindingRow}>
              <View style={styles.bindingInfo}>
                <Text style={styles.bindingTitle}>Navigation (Android Auto)</Text>
                <Text style={styles.bindingPkg} numberOfLines={1}>
                  {settings.navigationPackage || 'Auto-detect Android Auto / Maps'}
                </Text>
              </View>
              {settings.navigationPackage ? (
                <TouchCard
                  onPress={() => onUpdateSettings({ navigationPackage: null })}
                  style={styles.resetPill}
                >
                  <Text style={styles.resetPillText}>Reset</Text>
                </TouchCard>
              ) : null}
            </View>

            <View style={styles.bindingRow}>
              <View style={styles.bindingInfo}>
                <Text style={styles.bindingTitle}>Phone App</Text>
                <Text style={styles.bindingPkg} numberOfLines={1}>
                  {settings.phonePackage || 'Auto-detect Dialer / BT Phone'}
                </Text>
              </View>
              {settings.phonePackage ? (
                <TouchCard
                  onPress={() => onUpdateSettings({ phonePackage: null })}
                  style={styles.resetPill}
                >
                  <Text style={styles.resetPillText}>Reset</Text>
                </TouchCard>
              ) : null}
            </View>

            <View style={styles.bindingRow}>
              <View style={styles.bindingInfo}>
                <Text style={styles.bindingTitle}>Car Settings App</Text>
                <Text style={styles.bindingPkg} numberOfLines={1}>
                  {settings.carSettingsPackage || 'Auto-detect OEM Car Settings'}
                </Text>
              </View>
              {settings.carSettingsPackage ? (
                <TouchCard
                  onPress={() => onUpdateSettings({ carSettingsPackage: null })}
                  style={styles.resetPill}
                >
                  <Text style={styles.resetPillText}>Reset</Text>
                </TouchCard>
              ) : null}
            </View>

            <TouchCard
              onPress={() => {
                onRefreshApps();
                onClose();
              }}
              style={[styles.topActionBtn, { marginTop: 6 }]}
            >
              <Ionicons name="refresh" size={17} color={COLORS.accentCyan} />
              <Text style={styles.topActionText}>Refresh Installed Apps</Text>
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
    maxWidth: 640,
    maxHeight: '88%',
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
    fontSize: 20,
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
    paddingBottom: 6,
  },
  topRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  topActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  accentBtn: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: 'rgba(56, 189, 248, 0.42)',
  },
  topActionText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleCard: {
    flex: 1,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  toggleLabel: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
  },
  toggleValue: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 3,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  presetActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.22)',
    borderColor: 'rgba(56, 189, 248, 0.5)',
  },
  swatchDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  presetText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  presetTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  urlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  applyBtn: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    color: COLORS.background,
    fontSize: 13,
    fontWeight: '700',
  },
  bindingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.045)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  bindingInfo: {
    flex: 1,
  },
  bindingTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  bindingPkg: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  resetPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  resetPillText: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
    fontWeight: '600',
  },
});
