import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { FadeInView } from '../../components/FadeInView';
import { colors, font, radius, spacing } from '../../theme';
import { selectCompleted, useAppStore } from '../../store/useAppStore';

export function ProgressScreen() {
  const plan = useAppStore(s => s.plan);
  const completed = selectCompleted(plan);
  if (!plan) return null;

  const unlockedAchievements = plan.achievements.filter(a => a.threshold <= completed.length);

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={font.title}>Your Progress</Text>

        {completed.length === 0 ? (
          <FadeInView style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={[font.heading, styles.centerText]}>Nothing here yet — and that’s fine</Text>
            <Text style={[font.dim, styles.centerText]}>
              Master your first skill and this page starts filling up with things you can actually do.
            </Text>
          </FadeInView>
        ) : (
          <>
            <FadeInView>
              <Card style={styles.section}>
                <Text style={styles.sectionLabel}>YOU CAN NOW</Text>
                {completed.map(skill => (
                  <View key={skill.id} style={styles.abilityRow}>
                    <Text style={styles.tick}>✓</Text>
                    <Text style={[font.body, styles.ability]}>{skill.unlocks}</Text>
                  </View>
                ))}
              </Card>
            </FadeInView>

            <FadeInView delay={150}>
              <Text style={[font.heading, styles.achievementsTitle]}>Achievements</Text>
              <View style={styles.achievements}>
                {plan.achievements.map(a => {
                  const unlocked = unlockedAchievements.includes(a);
                  return (
                    <Card key={a.id} style={[styles.achievement, !unlocked && styles.locked]}>
                      <Text style={styles.achievementEmoji}>{unlocked ? a.emoji : '🔒'}</Text>
                      <Text style={[font.body, styles.achievementName]}>{a.title}</Text>
                      <Text style={[font.small, styles.centerText]}>
                        {unlocked ? a.description : `Master ${a.threshold} skill${a.threshold > 1 ? 's' : ''}`}
                      </Text>
                      {unlocked && <Text style={styles.unlockedTag}>UNLOCKED</Text>}
                    </Card>
                  );
                })}
              </View>
            </FadeInView>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(5), gap: spacing(5) },
  empty: { alignItems: 'center', gap: spacing(3), marginTop: spacing(16), paddingHorizontal: spacing(6) },
  emptyEmoji: { fontSize: 52 },
  centerText: { textAlign: 'center' },
  section: { gap: spacing(3) },
  sectionLabel: { color: colors.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  abilityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  tick: { color: colors.success, fontSize: 16, fontWeight: '700' },
  ability: { flex: 1 },
  achievementsTitle: { marginBottom: spacing(3) },
  achievements: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(3) },
  achievement: {
    flexBasis: '47%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing(1.5),
    borderRadius: radius.lg,
  },
  locked: { opacity: 0.45 },
  achievementEmoji: { fontSize: 34 },
  achievementName: { fontWeight: '700', textAlign: 'center' },
  unlockedTag: {
    color: colors.success,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: spacing(1),
  },
});
