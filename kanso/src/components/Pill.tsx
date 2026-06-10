import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import type { Difficulty } from '../types';

const DIFFICULTY_META: Record<Difficulty, { label: string; color: string }> = {
  easy: { label: 'Easy', color: colors.success },
  medium: { label: 'Medium', color: colors.fire },
  hard: { label: 'Challenging', color: colors.danger },
};

export function DifficultyPill({ difficulty }: { difficulty: Difficulty }) {
  const meta = DIFFICULTY_META[difficulty];
  return <Pill label={meta.label} color={meta.color} />;
}

export function Pill({ label, color = colors.textDim }: { label: string; color?: string }) {
  return (
    <View style={[styles.pill, { borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(1),
    alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '600' },
});
