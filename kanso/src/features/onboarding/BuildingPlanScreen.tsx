import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Check, CloudOff, Scissors, Sparkles, Target } from 'lucide-react-native';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { FadeInView } from '../../components/FadeInView';
import { colors, font, radius, spacing } from '../../theme';
import { generatePlan } from '../../api/client';
import { useAppStore } from '../../store/useAppStore';
import { haptics } from '../../utils/haptics';
import type { RootStackParamList } from '../../app/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'BuildingPlan'>;

const BUILD_STEPS = [
  { label: 'Understanding your goal', Icon: Target },
  { label: 'Removing unnecessary topics', Icon: Scissors },
  { label: 'Selecting core techniques', Icon: Sparkles },
];
const STEP_INTERVAL = 1100;

function PulsingBadge() {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.12, duration: 800, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scale]);
  return (
    <Animated.View style={[styles.badge, { transform: [{ scale }] }]}>
      <Sparkles size={30} color="#fff" />
    </Animated.View>
  );
}

export function BuildingPlanScreen({ navigation }: Props) {
  const answers = useAppStore(s => s.answers);
  const setPlan = useAppStore(s => s.setPlan);
  const [stepsDone, setStepsDone] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const run = useCallback(async () => {
    if (!answers) return;
    setError(null);
    setStepsDone(0);

    const ticker = setInterval(() => {
      haptics.tick();
      setStepsDone(n => Math.min(n + 1, BUILD_STEPS.length));
    }, STEP_INTERVAL);

    try {
      const [plan] = await Promise.all([
        generatePlan(answers),
        new Promise<void>(resolve => setTimeout(() => resolve(), BUILD_STEPS.length * STEP_INTERVAL)),
      ]);
      clearInterval(ticker);
      setStepsDone(BUILD_STEPS.length);
      setTimeout(() => {
        setPlan(plan);
        navigation.replace('Main');
      }, 600);
    } catch (e) {
      clearInterval(ticker);
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
  }, [answers, setPlan, navigation]);

  useEffect(() => {
    run();
  }, [run, attempt]);

  return (
    <Screen style={styles.center}>
      {error ? (
        <FadeInView style={styles.errorBox}>
          <View style={[styles.badge, styles.errorBadge]}>
            <CloudOff size={26} color={colors.danger} />
          </View>
          <Text style={[font.title, styles.centerText]}>Hit a snag</Text>
          <Text style={[font.dim, styles.centerText]}>{error}</Text>
          <Button label="Retry" onPress={() => setAttempt(a => a + 1)} style={styles.retry} />
        </FadeInView>
      ) : (
        <>
          <PulsingBadge />
          <Text style={[font.display, styles.title]}>Building your path</Text>
          <Text style={[font.dim, styles.centerText]}>
            Only what you need for “{answers?.goal}”. Nothing else.
          </Text>
          <View style={styles.steps}>
            {BUILD_STEPS.map(({ label, Icon }, i) => {
              const isDone = i < stepsDone;
              const active = i === stepsDone;
              return (
                <View key={label} style={styles.stepRow}>
                  <View style={[styles.stepIcon, isDone && styles.stepIconDone]}>
                    {isDone ? (
                      <Check size={15} color="#fff" />
                    ) : active ? (
                      <ActivityIndicator size="small" color={colors.accent} />
                    ) : (
                      <Icon size={15} color={colors.textFaint} />
                    )}
                  </View>
                  <Text style={[font.body, !isDone && !active && styles.pending]}>{label}</Text>
                </View>
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  badge: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBadge: { backgroundColor: colors.dangerSoft },
  title: { marginTop: spacing(6), marginBottom: spacing(2), textAlign: 'center' },
  centerText: { textAlign: 'center' },
  steps: { marginTop: spacing(9), gap: spacing(4), alignSelf: 'stretch', paddingHorizontal: spacing(8) },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  stepIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconDone: { backgroundColor: colors.success },
  pending: { color: colors.textFaint },
  errorBox: { alignItems: 'center', gap: spacing(3) },
  retry: { alignSelf: 'stretch', marginTop: spacing(4), minWidth: 200 },
});
