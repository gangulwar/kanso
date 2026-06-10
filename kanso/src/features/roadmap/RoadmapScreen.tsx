import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { PressableScale } from '../../components/PressableScale';
import { FadeInView } from '../../components/FadeInView';
import { DifficultyPill, Pill } from '../../components/Pill';
import { colors, font, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import type { Skill } from '../../types';
import type { RootStackParamList } from '../../app/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const NODE: Record<Skill['status'], { icon: string; color: string }> = {
  completed: { icon: '✓', color: colors.success },
  current: { icon: '🔥', color: colors.fire },
  upcoming: { icon: '○', color: colors.textFaint },
  skipped: { icon: '⏭', color: colors.textFaint },
};

export function RoadmapScreen() {
  const navigation = useNavigation<Nav>();
  const plan = useAppStore(s => s.plan);
  if (!plan) return null;

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={font.title}>Your {plan.hobby} Path</Text>
        <Text style={[font.dim, styles.subtitle]}>
          {plan.skills.length} skills. That’s all you need for “{plan.goal}”.
        </Text>

        {plan.skills.map((skill, i) => (
          <FadeInView key={skill.id} delay={i * 90}>
            <View style={styles.row}>
              <View style={styles.rail}>
                <View style={[styles.node, { borderColor: NODE[skill.status].color }]}>
                  <Text style={[styles.nodeIcon, { color: NODE[skill.status].color }]}>
                    {NODE[skill.status].icon}
                  </Text>
                </View>
                {i < plan.skills.length - 1 && <View style={styles.line} />}
              </View>

              <PressableScale
                style={styles.cardWrap}
                onPress={() => navigation.navigate('SkillDetail', { skillId: skill.id })}>
                <Card
                  highlighted={skill.status === 'current'}
                  style={[styles.card, skill.status === 'upcoming' && styles.dimmed]}>
                  {skill.status === 'current' && (
                    <Text style={styles.currentTag}>UP NEXT</Text>
                  )}
                  <Text style={[font.heading, skill.status === 'skipped' && styles.struck]}>
                    {skill.title}
                  </Text>
                  <Text style={font.dim}>{skill.why}</Text>
                  <View style={styles.meta}>
                    <Pill label={`⏱ ${skill.minutes} min`} />
                    <DifficultyPill difficulty={skill.difficulty} />
                  </View>
                </Card>
              </PressableScale>
            </View>
          </FadeInView>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(5) },
  subtitle: { marginTop: spacing(1), marginBottom: spacing(6) },
  row: { flexDirection: 'row' },
  rail: { alignItems: 'center', marginRight: spacing(3) },
  node: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  nodeIcon: { fontSize: 15 },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: spacing(1) },
  cardWrap: { flex: 1, marginBottom: spacing(4) },
  card: { gap: spacing(2) },
  dimmed: { opacity: 0.55 },
  struck: { textDecorationLine: 'line-through', color: colors.textDim },
  currentTag: { color: colors.fire, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  meta: { flexDirection: 'row', gap: spacing(2), marginTop: spacing(1) },
});
