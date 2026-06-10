import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { FadeInView } from '../../components/FadeInView';
import { colors, font, radius, spacing } from '../../theme';
import { selectCompleted, selectCurrentSkill, useAppStore } from '../../store/useAppStore';
import type { RootStackParamList } from '../../app/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const plan = useAppStore(s => s.plan);
  const streak = useAppStore(s => s.streak);
  const current = selectCurrentSkill(plan);
  const completed = selectCompleted(plan);

  if (!plan) return null;

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <FadeInView>
          <Text style={font.dim}>Hey 👋</Text>
          <Text style={[font.title, styles.headline]}>
            Become 1% better at {plan.hobby} today
          </Text>
        </FadeInView>

        <FadeInView delay={120}>
          {current ? (
            <Card highlighted style={styles.currentCard}>
              <Text style={styles.currentLabel}>🔥 CURRENT SKILL</Text>
              <Text style={[font.heading, styles.skillTitle]}>{current.title}</Text>
              <Text style={font.dim}>{current.minutes} min practice</Text>
              <Button
                label="Start Session"
                onPress={() => navigation.navigate('SkillDetail', { skillId: current.id })}
                style={styles.startButton}
              />
            </Card>
          ) : (
            <Card style={styles.currentCard}>
              <Text style={styles.currentLabel}>🎉 PATH COMPLETE</Text>
              <Text style={[font.heading, styles.skillTitle]}>
                You did it. {plan.hobby} is officially your thing.
              </Text>
              <Text style={font.dim}>Check Progress to see everything you can do now.</Text>
            </Card>
          )}
        </FadeInView>

        <FadeInView delay={240} style={styles.statsRow}>
          <Stat emoji="🔥" value={`${streak}`} label="day streak" />
          <Stat emoji="✅" value={`${completed.length}/${plan.skills.length}`} label="skills done" />
        </FadeInView>

        <FadeInView delay={360}>
          <Card style={styles.milestone}>
            <Text style={font.small}>NEXT MILESTONE</Text>
            <Text style={[font.body, styles.milestoneText]}>🎯 {plan.milestone}</Text>
          </Card>
        </FadeInView>
      </ScrollView>
    </Screen>
  );
}

function Stat({ emoji, value, label }: { emoji: string; value: string; label: string }) {
  return (
    <Card style={styles.stat}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={font.small}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(5), gap: spacing(4) },
  headline: { marginTop: spacing(1) },
  currentCard: { gap: spacing(2) },
  currentLabel: { color: colors.fire, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  skillTitle: { marginBottom: spacing(1) },
  startButton: { marginTop: spacing(3) },
  statsRow: { flexDirection: 'row', gap: spacing(4) },
  stat: { flex: 1, alignItems: 'center', gap: spacing(1), borderRadius: radius.lg },
  statEmoji: { fontSize: 22 },
  statValue: { fontSize: 22, fontWeight: '700', color: colors.text },
  milestone: { gap: spacing(2) },
  milestoneText: { fontWeight: '600' },
});
