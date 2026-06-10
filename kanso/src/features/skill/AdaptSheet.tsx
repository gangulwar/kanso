import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { Button } from '../../components/Button';
import { PressableScale } from '../../components/PressableScale';
import { FadeInView } from '../../components/FadeInView';
import { colors, font, radius, spacing } from '../../theme';
import { adaptSkill } from '../../api/mock';
import { useAppStore } from '../../store/useAppStore';
import type { AdaptAction, AdaptResult, Plan, Skill } from '../../types';

interface Props {
  visible: boolean;
  onClose: () => void;
  plan: Plan;
  skill: Skill;
}

const OPTIONS: { action: AdaptAction; emoji: string; title: string; subtitle: string }[] = [
  { action: 'easier', emoji: '🪜', title: 'Make it easier', subtitle: 'Break it into smaller steps' },
  { action: 'replace', emoji: '🔄', title: 'Replace this skill', subtitle: 'Swap for a simpler technique' },
  { action: 'skip', emoji: '⏭️', title: 'Skip for now', subtitle: 'Come back to it later' },
];

type Phase = { name: 'options' } | { name: 'loading' } | { name: 'result'; result: AdaptResult; action: AdaptAction } | { name: 'error'; message: string; action: AdaptAction };

export function AdaptSheet({ visible, onClose, plan, skill }: Props) {
  const replaceSkill = useAppStore(s => s.replaceSkill);
  const skipSkill = useAppStore(s => s.skipSkill);
  const [phase, setPhase] = useState<Phase>({ name: 'options' });

  const close = () => {
    onClose();
    setTimeout(() => setPhase({ name: 'options' }), 300);
  };

  const choose = async (action: AdaptAction) => {
    setPhase({ name: 'loading' });
    try {
      const result = await adaptSkill(plan, skill, action);
      setPhase({ name: 'result', result, action });
    } catch (e) {
      setPhase({ name: 'error', message: e instanceof Error ? e.message : 'Something went wrong.', action });
    }
  };

  const apply = (result: AdaptResult) => {
    if (result.skill) {
      replaceSkill(skill.id, result.skill);
    } else {
      skipSkill(skill.id);
    }
    close();
  };

  return (
    <BottomSheet visible={visible} onClose={close}>
      {phase.name === 'options' && (
        <View style={styles.section}>
          <Text style={font.heading}>Too difficult? All good.</Text>
          <Text style={font.dim}>Your path adapts to you — not the other way around.</Text>
          {OPTIONS.map(opt => (
            <PressableScale key={opt.action} onPress={() => choose(opt.action)} style={styles.option}>
              <Text style={styles.optionEmoji}>{opt.emoji}</Text>
              <View style={styles.optionText}>
                <Text style={[font.body, styles.optionTitle]}>{opt.title}</Text>
                <Text style={font.small}>{opt.subtitle}</Text>
              </View>
            </PressableScale>
          ))}
        </View>
      )}

      {phase.name === 'loading' && (
        <View style={[styles.section, styles.loading]}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={font.dim}>Adjusting your path…</Text>
        </View>
      )}

      {phase.name === 'result' && (
        <FadeInView style={styles.section}>
          <Text style={styles.aiTag}>✨ YOUR COACH</Text>
          <Text style={font.body}>{phase.result.message}</Text>
          {phase.result.skill && (
            <View style={styles.preview}>
              <Text style={[font.body, styles.optionTitle]}>{phase.result.skill.title}</Text>
              <Text style={font.small}>
                {phase.result.skill.minutes} min · {phase.result.skill.difficulty}
              </Text>
            </View>
          )}
          <Button label="Sounds good" onPress={() => apply(phase.result)} />
          <Button label="Keep it as is" variant="ghost" onPress={close} />
        </FadeInView>
      )}

      {phase.name === 'error' && (
        <View style={styles.section}>
          <Text style={font.heading}>😅 Hit a snag</Text>
          <Text style={font.dim}>{phase.message}</Text>
          <Button label="Retry" onPress={() => choose(phase.action)} />
          <Button label="Cancel" variant="ghost" onPress={close} />
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing(3), paddingTop: spacing(1) },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(4),
  },
  optionEmoji: { fontSize: 24 },
  optionText: { flex: 1, gap: 2 },
  optionTitle: { fontWeight: '600' },
  loading: { alignItems: 'center', paddingVertical: spacing(8) },
  aiTag: { color: colors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  preview: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing(4),
    gap: 2,
  },
});
