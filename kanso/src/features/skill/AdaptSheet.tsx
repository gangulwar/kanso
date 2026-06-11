import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Layers, RefreshCw, SkipForward, Sparkles } from 'lucide-react-native';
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

const OPTIONS: {
  action: AdaptAction;
  Icon: typeof Layers;
  title: string;
  subtitle: string;
}[] = [
  { action: 'easier', Icon: Layers, title: 'Make it easier', subtitle: 'Break it into smaller steps' },
  { action: 'replace', Icon: RefreshCw, title: 'Replace this skill', subtitle: 'Swap for a simpler technique' },
  { action: 'skip', Icon: SkipForward, title: 'Skip for now', subtitle: 'Come back to it later' },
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
          {OPTIONS.map(({ action, Icon, title, subtitle }) => (
            <PressableScale key={action} onPress={() => choose(action)} style={styles.option}>
              <View style={styles.optionIcon}>
                <Icon size={18} color={colors.accent} />
              </View>
              <View style={styles.optionText}>
                <Text style={[font.body, styles.optionTitle]}>{title}</Text>
                <Text style={font.small}>{subtitle}</Text>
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
          <View style={styles.aiTagRow}>
            <Sparkles size={14} color={colors.accent} />
            <Text style={styles.aiTag}>YOUR COACH</Text>
          </View>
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
          <Text style={font.heading}>Hit a snag</Text>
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
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(4),
  },
  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { flex: 1, gap: 2 },
  optionTitle: { fontWeight: '600' },
  loading: { alignItems: 'center', paddingVertical: spacing(8) },
  aiTagRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
  aiTag: { color: colors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  preview: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing(4),
    gap: 2,
  },
});
