import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CheckCircle2, Clock, Flame, Hourglass, Target } from 'lucide-react-native';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { FadeInView } from '../../components/FadeInView';
import { ProgressRing } from '../../components/ProgressRing';
import { colors, font, radius, spacing } from '../../theme';
import { selectCompleted, selectCurrentSkill, useAppStore } from '../../store/useAppStore';
import type { RootStackParamList } from '../../app/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function useTimeLeftToday() {
  const compute = () => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const mins = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 60000));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return {
      label: h > 0 ? `${h}h ${m}m left today` : `${m}m left today`,
      urgent: mins < 180,
    };
  };
  const [left, setLeft] = useState(compute);
  useEffect(() => {
    const id = setInterval(() => setLeft(compute()), 30000);
    return () => clearInterval(id);
  }, []);
  return left;
}

function DailyCountdown() {
  const { label, urgent } = useTimeLeftToday();
  const color = urgent ? colors.fire : colors.textDim;
  return (
    <View style={[styles.countdown, urgent && styles.countdownUrgent]}>
      <Hourglass size={13} color={color} />
      <Text style={[font.small, { color, fontWeight: '600' }]}>{label}</Text>
    </View>
  );
}

function PulsingFlame() {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.15, duration: 700, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scale]);
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Flame size={22} color={colors.fire} fill={colors.fire} />
    </Animated.View>
  );
}

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const plan = useAppStore(s => s.plan);
  const streak = useAppStore(s => s.streak);
  const current = selectCurrentSkill(plan);
  const completed = selectCompleted(plan);

  if (!plan) return null;

  const progress = completed.length / plan.skills.length;

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <FadeInView style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={font.dim}>{greeting()}</Text>
            <Text style={font.display}>Become 1% better at {plan.hobby} today</Text>
          </View>
        </FadeInView>

        <FadeInView delay={100}>
          <Card style={styles.progressCard}>
            <ProgressRing
              progress={progress}
              size={104}
              label={`${Math.round(progress * 100)}%`}
              sublabel="of path"
            />
            <View style={styles.progressMeta}>
              <View style={styles.metaRow}>
                <PulsingFlame />
                <View>
                  <Text style={styles.metaValue}>{streak} days</Text>
                  <Text style={font.small}>practice streak</Text>
                </View>
              </View>
              <View style={styles.metaRow}>
                <CheckCircle2 size={22} color={colors.success} />
                <View>
                  <Text style={styles.metaValue}>
                    {completed.length} of {plan.skills.length}
                  </Text>
                  <Text style={font.small}>skills mastered</Text>
                </View>
              </View>
            </View>
          </Card>
        </FadeInView>

        <FadeInView delay={220}>
          {current ? (
            <Card highlighted style={styles.currentCard}>
              <View style={styles.focusHeader}>
                <Text style={[font.label, styles.currentLabel]}>Today’s focus</Text>
                <DailyCountdown />
              </View>
              <Text style={[font.title, styles.skillTitle]}>{current.title}</Text>
              <View style={styles.timeRow}>
                <Clock size={14} color={colors.textDim} />
                <Text style={font.dim}>{current.minutes} min practice</Text>
              </View>
              <Button
                label="Start Session"
                onPress={() => navigation.navigate('SkillDetail', { skillId: current.id })}
                style={styles.startButton}
              />
            </Card>
          ) : (
            <Card style={styles.currentCard}>
              <Text style={[font.label, { color: colors.success }]}>Path complete</Text>
              <Text style={[font.title, styles.skillTitle]}>
                {plan.hobby} is officially your thing.
              </Text>
              <Text style={font.dim}>Check Progress to see everything you can do now.</Text>
            </Card>
          )}
        </FadeInView>

        <FadeInView delay={340}>
          <Card style={styles.milestone}>
            <View style={styles.milestoneIcon}>
              <Target size={18} color={colors.accent} />
            </View>
            <View style={styles.milestoneText}>
              <Text style={font.label}>Next milestone</Text>
              <Text style={[font.body, styles.milestoneTitle]}>{plan.milestone}</Text>
            </View>
          </Card>
        </FadeInView>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(5), gap: spacing(4) },
  headerRow: { marginBottom: spacing(1) },
  headerText: { gap: spacing(1) },
  progressCard: { flexDirection: 'row', alignItems: 'center', gap: spacing(5) },
  progressMeta: { flex: 1, gap: spacing(4) },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  metaValue: { fontSize: 17, fontWeight: '700', color: colors.text },
  currentCard: { gap: spacing(2) },
  focusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing(2),
  },
  currentLabel: { color: colors.accent },
  countdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
    borderRadius: radius.full,
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(1),
    backgroundColor: colors.surfaceAlt,
  },
  countdownUrgent: { backgroundColor: colors.fireSoft },
  skillTitle: { marginBottom: spacing(1) },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
  startButton: { marginTop: spacing(3) },
  milestone: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  milestoneIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneText: { flex: 1, gap: 2 },
  milestoneTitle: { fontWeight: '600' },
});
