import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BookOpen, Check, CheckCircle, ChevronRight, Clock, PlayCircle, Unlock } from 'lucide-react-native';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { FadeInView } from '../../components/FadeInView';
import { DifficultyPill } from '../../components/Pill';
import { colors, font, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { haptics } from '../../utils/haptics';
import type { RootStackParamList } from '../../app/RootNavigator';
import { AdaptSheet } from './AdaptSheet';
import type { Resource } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SkillDetail'>;

export function SkillDetailScreen({ route, navigation }: Props) {
  const { skillId } = route.params;
  const plan = useAppStore(s => s.plan);
  const masterSkill = useAppStore(s => s.masterSkill);
  const completedResources = useAppStore(s => s.completedResources);
  const [sheetOpen, setSheetOpen] = useState(false);

  const skill = plan?.skills.find(s => s.id === skillId);
  if (!plan || !skill) return null;

  const isDone = skill.status === 'completed';

  const onMastered = () => {
    haptics.success();
    masterSkill(skill.id);
    navigation.goBack();
  };

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <FadeInView>
          <View style={styles.meta}>
            <View style={styles.timePill}>
              <Clock size={12} color={colors.textDim} />
              <Text style={font.small}>{skill.minutes} min</Text>
            </View>
            <DifficultyPill difficulty={skill.difficulty} />
          </View>
          <Text style={[font.display, styles.title]}>{skill.title}</Text>
        </FadeInView>

        <FadeInView delay={100}>
          <Card style={styles.section}>
            <Text style={font.label}>Why this matters</Text>
            <Text style={font.body}>{skill.why}</Text>
            <View style={styles.unlocksRow}>
              <Unlock size={14} color={colors.success} />
              <Text style={[font.dim, styles.unlocksText]}>{skill.unlocks}</Text>
            </View>
          </Card>
        </FadeInView>

        <FadeInView delay={200}>
          <Card style={styles.section}>
            <Text style={font.label}>Resources</Text>
            {skill.resources.map(r => (
              <ResourceItem
                key={r.id}
                resource={r}
                done={(completedResources[skill.id] ?? []).includes(r.id)}
                onPress={() => navigation.push('ResourceViewer', {
                  skillId: skill.id,
                  resourceId: r.id,
                  resourceKind: r.kind,
                  resourceTitle: r.title,
                })}
              />
            ))}
          </Card>
        </FadeInView>

        <FadeInView delay={300} style={styles.actions}>
          {isDone ? (
            <Card style={styles.doneCard}>
              <Check size={18} color={colors.success} />
              <Text style={[font.body, styles.doneText]}>Mastered — nice work</Text>
            </Card>
          ) : (
            <>
              <Button label="Mark as Mastered" onPress={onMastered} />
              <Button label="I need help here" variant="ghost" onPress={() => setSheetOpen(true)} />
            </>
          )}
        </FadeInView>
      </ScrollView>

      <AdaptSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} plan={plan} skill={skill} />
    </Screen>
  );
}

function ResourceItem({ resource: r, done, onPress }: { resource: Resource; done: boolean; onPress: () => void }) {
  const isVideo = r.kind === 'video';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.resourceRow, pressed && styles.resourceRowPressed]}>
      <View style={styles.resourceIcon}>
        {isVideo
          ? <PlayCircle size={18} color={colors.accent} />
          : <BookOpen size={18} color={colors.accent} />}
      </View>
      <View style={styles.resourceText}>
        <Text style={[font.body, styles.resourceTitle]}>{r.title}</Text>
        <Text style={font.small}>{r.duration}</Text>
      </View>
      {done
        ? <CheckCircle size={18} color={colors.success} />
        : <ChevronRight size={18} color={colors.textFaint} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(5), gap: spacing(4) },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing(2), marginBottom: spacing(3) },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(1),
  },
  title: { lineHeight: 38 },
  section: { gap: spacing(3) },
  unlocksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    backgroundColor: colors.successSoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(2),
  },
  unlocksText: { color: colors.success, fontWeight: '600', flex: 1 },
  resourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    paddingVertical: spacing(1),
  },
  resourceRowPressed: { opacity: 0.6 },
  resourceIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resourceText: { flex: 1, gap: 2 },
  resourceTitle: { fontWeight: '600' },
  actions: { gap: spacing(3), marginTop: spacing(2) },
  doneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(2),
    backgroundColor: colors.successSoft,
    borderColor: colors.success,
  },
  doneText: { color: colors.success, fontWeight: '600' },
});
