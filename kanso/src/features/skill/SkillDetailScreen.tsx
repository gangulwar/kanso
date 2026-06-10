import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { FadeInView } from '../../components/FadeInView';
import { DifficultyPill, Pill } from '../../components/Pill';
import { colors, font, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import type { RootStackParamList } from '../../app/RootNavigator';
import { AdaptSheet } from './AdaptSheet';

type Props = NativeStackScreenProps<RootStackParamList, 'SkillDetail'>;

export function SkillDetailScreen({ route, navigation }: Props) {
  const { skillId } = route.params;
  const plan = useAppStore(s => s.plan);
  const masterSkill = useAppStore(s => s.masterSkill);
  const [sheetOpen, setSheetOpen] = useState(false);

  const skill = plan?.skills.find(s => s.id === skillId);
  if (!plan || !skill) return null;

  const isDone = skill.status === 'completed';

  const onMastered = () => {
    masterSkill(skill.id);
    navigation.goBack();
  };

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <FadeInView>
          <View style={styles.meta}>
            <Pill label={`⏱ ${skill.minutes} min`} />
            <DifficultyPill difficulty={skill.difficulty} />
          </View>
          <Text style={[font.title, styles.title]}>{skill.title}</Text>
        </FadeInView>

        <FadeInView delay={100}>
          <Card style={styles.section}>
            <Text style={styles.sectionLabel}>WHY THIS MATTERS</Text>
            <Text style={font.body}>{skill.why}</Text>
            <Text style={[font.dim, styles.unlocks]}>
              Unlocks: <Text style={styles.unlocksText}>{skill.unlocks}</Text>
            </Text>
          </Card>
        </FadeInView>

        <FadeInView delay={200}>
          <Card style={styles.section}>
            <Text style={styles.sectionLabel}>RESOURCES</Text>
            {skill.resources.map(r => (
              <View key={r.id} style={styles.resource}>
                <Text style={styles.resourceIcon}>{r.kind === 'video' ? '🎬' : '📖'}</Text>
                <View style={styles.resourceText}>
                  <Text style={font.body}>{r.title}</Text>
                  <Text style={font.small}>{r.duration}</Text>
                </View>
              </View>
            ))}
          </Card>
        </FadeInView>

        <FadeInView delay={300} style={styles.actions}>
          {isDone ? (
            <Card style={styles.doneCard}>
              <Text style={[font.body, styles.doneText]}>✓ Mastered — nice work</Text>
            </Card>
          ) : (
            <>
              <Button label="Mastered ✓" onPress={onMastered} />
              <Button label="Too difficult" variant="ghost" onPress={() => setSheetOpen(true)} />
            </>
          )}
        </FadeInView>
      </ScrollView>

      <AdaptSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} plan={plan} skill={skill} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(5), gap: spacing(4) },
  meta: { flexDirection: 'row', gap: spacing(2), marginBottom: spacing(3) },
  title: { lineHeight: 34 },
  section: { gap: spacing(3) },
  sectionLabel: { color: colors.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  unlocks: { marginTop: spacing(1) },
  unlocksText: { color: colors.success, fontWeight: '600' },
  resource: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  resourceIcon: { fontSize: 22 },
  resourceText: { flex: 1, gap: 2 },
  actions: { gap: spacing(3), marginTop: spacing(2) },
  doneCard: { backgroundColor: colors.successSoft, borderColor: colors.success, borderRadius: radius.md },
  doneText: { color: colors.success, fontWeight: '600', textAlign: 'center' },
});
