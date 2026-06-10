import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Clock, Plus, Sparkles } from 'lucide-react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { Button } from '../../components/Button';
import { PressableScale } from '../../components/PressableScale';
import { colors, font, radius, spacing } from '../../theme';
import { suggestSkills } from '../../api/client';
import { useAppStore } from '../../store/useAppStore';
import type { Plan, Skill } from '../../types';

interface Props {
  visible: boolean;
  onClose: () => void;
  plan: Plan;
}

type Phase =
  | { name: 'loading' }
  | { name: 'list'; suggestions: Skill[] }
  | { name: 'error'; message: string };

export function AddSkillSheet({ visible, onClose, plan }: Props) {
  const addSkill = useAppStore(s => s.addSkill);
  const [phase, setPhase] = useState<Phase>({ name: 'loading' });

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    setPhase({ name: 'loading' });
    suggestSkills(plan)
      .then(suggestions => !cancelled && setPhase({ name: 'list', suggestions }))
      .catch(e =>
        !cancelled &&
        setPhase({ name: 'error', message: e instanceof Error ? e.message : 'Something went wrong.' }),
      );
    return () => {
      cancelled = true;
    };
  }, [visible, plan]);

  const add = (skill: Skill) => {
    addSkill(skill);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <Sparkles size={16} color={colors.accent} />
        <Text style={font.label}>Suggested for your goal</Text>
      </View>
      <Text style={[font.dim, styles.subtitle]}>
        Skills we trimmed to keep your path short. Add one back if you’re hungry for more.
      </Text>

      {phase.name === 'loading' && (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
          <Text style={font.dim}>Reviewing your path…</Text>
        </View>
      )}

      {phase.name === 'list' &&
        (phase.suggestions.length === 0 ? (
          <Text style={[font.dim, styles.empty]}>
            Your path already covers everything you need for “{plan.goal}”. Finish it first — then
            we’ll talk.
          </Text>
        ) : (
          <View style={styles.list}>
            {phase.suggestions.map(skill => (
              <PressableScale key={skill.id} onPress={() => add(skill)} style={styles.item}>
                <View style={styles.itemText}>
                  <Text style={[font.body, styles.itemTitle]}>{skill.title}</Text>
                  <Text style={font.small} numberOfLines={2}>
                    {skill.why}
                  </Text>
                  <View style={styles.itemMeta}>
                    <Clock size={12} color={colors.textDim} />
                    <Text style={font.small}>{skill.minutes} min</Text>
                  </View>
                </View>
                <View style={styles.addIcon}>
                  <Plus size={18} color={colors.accent} />
                </View>
              </PressableScale>
            ))}
          </View>
        ))}

      {phase.name === 'error' && (
        <View style={styles.list}>
          <Text style={font.dim}>{phase.message}</Text>
          <Button
            label="Retry"
            variant="ghost"
            onPress={() => {
              setPhase({ name: 'loading' });
              suggestSkills(plan)
                .then(suggestions => setPhase({ name: 'list', suggestions }))
                .catch(e =>
                  setPhase({
                    name: 'error',
                    message: e instanceof Error ? e.message : 'Something went wrong.',
                  }),
                );
            }}
          />
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing(2) },
  subtitle: { marginTop: spacing(2), marginBottom: spacing(4) },
  loading: { alignItems: 'center', gap: spacing(3), paddingVertical: spacing(8) },
  empty: { paddingVertical: spacing(6), textAlign: 'center' },
  list: { gap: spacing(3) },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing(4),
  },
  itemText: { flex: 1, gap: spacing(1) },
  itemTitle: { fontWeight: '600' },
  itemMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing(1) },
  addIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
