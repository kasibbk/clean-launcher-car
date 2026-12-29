import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../theme/tokens';

export function StatusToast({ message }: { message: string | null }) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: message ? 1 : 0,
      duration: message ? 160 : 200,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [message, opacity]);

  if (!message) return null;

  return (
    <View style={styles.anchor} pointerEvents="none">
      <Animated.View style={[styles.pill, { opacity }]}>
        <Text style={styles.text} numberOfLines={1}>
          {message}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 104,
    alignItems: 'center',
    zIndex: 100,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(12, 17, 27, 0.94)',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  text: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
});
