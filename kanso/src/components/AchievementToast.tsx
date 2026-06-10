import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, radius, spacing } from '../theme';
import { useAppStore } from '../store/useAppStore';

export function AchievementToast() {
  const achievement = useAppStore(s => s.justUnlocked);
  const clear = useAppStore(s => s.clearJustUnlocked);
  const progress = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!achievement) return;
    Animated.sequence([
      Animated.spring(progress, { toValue: 1, useNativeDriver: true, speed: 14 }),
      Animated.delay(2600),
      Animated.timing(progress, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => clear());
  }, [achievement, progress, clear]);

  if (!achievement) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { top: insets.top + spacing(2), opacity: progress, transform: [{ translateY }] }]}>
      <Text style={styles.emoji}>{achievement.emoji}</Text>
      <View style={styles.text}>
        <Text style={[font.body, styles.title]}>{achievement.title} unlocked!</Text>
        <Text style={font.small}>{achievement.description}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: spacing(5),
    right: spacing(5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.lg,
    padding: spacing(4),
    zIndex: 10,
    elevation: 8,
  },
  emoji: { fontSize: 30 },
  text: { flex: 1, gap: 2 },
  title: { fontWeight: '700' },
});
