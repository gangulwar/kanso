import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Award, Check, Lock, Medal, Sprout, Trophy } from 'lucide-react-native';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { FadeInView } from '../../components/FadeInView';
import { colors, font, radius, spacing } from '../../theme';
import { selectCompleted, useAppStore } from '../../store/useAppStore';

function tierIcon(threshold: number, unlocked: boolean) {
  const color = unlocked ? colors.gold : colors.textFaint;
  if (!unlocked) return <Lock size={26} color={color} />;
  if (threshold <= 1) return <Medal size={26} color={color} />;
  if (threshold <= 3) return <Award size={26} color={color} />;
  return <Trophy size={26} color={color} />;
}

export function ProgressScreen() {
  const plan = useAppStore(s => s.plan);
  const completed = selectCompleted(plan);
  if (!plan) return null;

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={font.display}>Your progress</Text>

        {completed.length === 0 ? (
          <FadeInView style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Sprout size={30} color={colors.accent} />
            </View>
            <Text style={[font.title, styles.centerText]}>Nothing here yet — and that’s fine</Text>
            <Text style={[font.dim, styles.centerText]}>
              Master your first skill and this page starts filling up with things you can actually do.
            </Text>
          </FadeInView>
        ) : (
          <>
            <FadeInView>
              <Card style={styles.section}>
                <Text style={font.label}>You can now</Text>
                {completed.map(skill => (
                  <View key={skill.id} style={styles.abilityRow}>
                    <View style={styles.tick}>
                      <Check size={13} color="#fff" />
                    </View>
                    <Text style={[font.body, styles.ability]}>{skill.unlocks}</Text>
                  </View>
                ))}
              </Card>
            </FadeInView>

            <FadeInView delay={150}>
              <Text style={[font.title, styles.achievementsTitle]}>Achievements</Text>
              <View style={styles.achievements}>
                {plan.achievements.map(a => {
                  const unlocked = a.threshold <= completed.length;
                  return (
                    <Card key={a.id} style={[styles.achievement, !unlocked && styles.locked]}>
                      <View style={[styles.medallion, unlocked && styles.medallionUnlocked]}>
                        {tierIcon(a.threshold, unlocked)}
                      </View>
                      <Text style={[font.body, styles.achievementName]}>{a.title}</Text>
                      <Text style={[font.small, styles.centerText]}>
                        {unlocked
                          ? a.description
                          : `Master ${a.threshold} skill${a.threshold > 1 ? 's' : ''}`}
                      </Text>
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
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: { textAlign: 'center' },
  section: { gap: spacing(3) },
  abilityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  tick: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ability: { flex: 1 },
  achievementsTitle: { marginBottom: spacing(3) },
  achievements: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(3) },
  achievement: {
    flexBasis: '47%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing(2),
  },
  locked: { opacity: 0.55 },
  medallion: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionUnlocked: { backgroundColor: colors.goldSoft },
  achievementName: { fontWeight: '700', textAlign: 'center' },
});
