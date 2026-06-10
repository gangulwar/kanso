import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { FadeInView } from '../../components/FadeInView';
import { colors, font, spacing } from '../../theme';
import { generatePlan } from '../../api/mock';
import { useAppStore } from '../../store/useAppStore';
import type { RootStackParamList } from '../../app/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'BuildingPlan'>;

const BUILD_STEPS = [
  'Understanding your goal',
  'Removing unnecessary topics',
  'Selecting core techniques',
];
const STEP_INTERVAL = 1100;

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

    const ticker = setInterval(
      () => setStepsDone(n => Math.min(n + 1, BUILD_STEPS.length)),
      STEP_INTERVAL,
    );

    try {
      const plan = await generatePlan(answers);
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
          <Text style={styles.errorEmoji}>😅</Text>
          <Text style={[font.heading, styles.centerText]}>Hit a snag</Text>
          <Text style={[font.dim, styles.centerText]}>{error}</Text>
          <Button label="Retry" onPress={() => setAttempt(a => a + 1)} style={styles.retry} />
        </FadeInView>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={[font.title, styles.title]}>Building your path…</Text>
          <Text style={[font.dim, styles.centerText]}>
            Only what you need for “{answers?.goal}”. Nothing else.
          </Text>
          <View style={styles.steps}>
            {BUILD_STEPS.map((label, i) => (
              <View key={label} style={styles.stepRow}>
                <Text style={[styles.check, i < stepsDone && styles.checkDone]}>
                  {i < stepsDone ? '✓' : '○'}
                </Text>
                <Text style={[font.body, i >= stepsDone && styles.pending]}>{label}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: spacing(6), marginBottom: spacing(2) },
  centerText: { textAlign: 'center' },
  steps: { marginTop: spacing(8), gap: spacing(4), alignSelf: 'stretch', paddingHorizontal: spacing(8) },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  check: { fontSize: 16, color: colors.textFaint, width: 22 },
  checkDone: { color: colors.success },
  pending: { color: colors.textFaint },
  errorBox: { alignItems: 'center', gap: spacing(3) },
  errorEmoji: { fontSize: 44 },
  retry: { alignSelf: 'stretch', marginTop: spacing(4), minWidth: 200 },
});
