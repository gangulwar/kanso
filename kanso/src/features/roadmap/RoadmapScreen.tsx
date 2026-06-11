import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Check, Clock, Flame, Plus, SkipForward } from 'lucide-react-native';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { PressableScale } from '../../components/PressableScale';
import { FadeInView } from '../../components/FadeInView';
import { DifficultyPill } from '../../components/Pill';
import { colors, font, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import type { Skill } from '../../types';
import type { RootStackParamList } from '../../app/RootNavigator';
import { AddSkillSheet } from './AddSkillSheet';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function Node({ status }: { status: Skill['status'] }) {
  switch (status) {
    case 'completed':
      return (
        <View style={[styles.node, styles.nodeDone]}>
          <Check size={15} color="#fff" />
        </View>
      );
    case 'current':
      return (
        <View style={[styles.node, styles.nodeCurrent]}>
          <Flame size={15} color={colors.fire} fill={colors.fire} />
        </View>
      );
    case 'skipped':
      return (
        <View style={styles.node}>
          <SkipForward size={13} color={colors.textFaint} />
        </View>
      );
    default:
      return (
        <View style={styles.node}>
          <View style={styles.nodeDot} />
        </View>
      );
  }
}

export function RoadmapScreen() {
  const navigation = useNavigation<Nav>();
  const plan = useAppStore(s => s.plan);
  const [addOpen, setAddOpen] = useState(false);
  if (!plan) return null;

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.titleText}>
            <Text style={font.display}>Your {plan.hobby} path</Text>
            <Text style={[font.dim, styles.subtitle]}>
              {plan.skills.length} skills. That’s all you need for “{plan.goal}”.
            </Text>
          </View>
        </View>

        {plan.skills.map((skill, i) => (
          <FadeInView key={skill.id} delay={i * 80}>
            <View style={styles.row}>
              <View style={styles.rail}>
                <Node status={skill.status} />
                {i < plan.skills.length - 1 && (
                  <View
                    style={[
                      styles.line,
                      skill.status === 'completed' && styles.lineDone,
                    ]}
                  />
                )}
              </View>

              <PressableScale
                style={styles.cardWrap}
                onPress={() => navigation.navigate('SkillDetail', { skillId: skill.id })}>
                <Card
                  highlighted={skill.status === 'current'}
                  style={[styles.card, skill.status === 'upcoming' && styles.dimmed]}>
                  {skill.status === 'current' && (
                    <Text style={[font.label, styles.currentTag]}>Up next</Text>
                  )}
                  <Text style={[font.heading, skill.status === 'skipped' && styles.struck]}>
                    {skill.title}
                  </Text>
                  <Text style={font.dim}>{skill.why}</Text>
                  <View style={styles.meta}>
                    <View style={styles.timePill}>
                      <Clock size={12} color={colors.textDim} />
                      <Text style={font.small}>{skill.minutes} min</Text>
                    </View>
                    <DifficultyPill difficulty={skill.difficulty} />
                  </View>
                </Card>
              </PressableScale>
            </View>
          </FadeInView>
        ))}

        <FadeInView delay={plan.skills.length * 80}>
          <PressableScale onPress={() => setAddOpen(true)} style={styles.addRow}>
            <View style={styles.addIcon}>
              <Plus size={16} color={colors.accent} />
            </View>
            <Text style={styles.addText}>Add a skill to your path</Text>
          </PressableScale>
        </FadeInView>
      </ScrollView>

      <AddSkillSheet visible={addOpen} onClose={() => setAddOpen(false)} plan={plan} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(5) },
  titleRow: { marginBottom: spacing(6) },
  titleText: { gap: spacing(1) },
  subtitle: { marginTop: spacing(1) },
  row: { flexDirection: 'row' },
  rail: { alignItems: 'center', marginRight: spacing(3) },
  node: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  nodeDone: { backgroundColor: colors.success, borderColor: colors.success },
  nodeCurrent: { borderColor: colors.fire, backgroundColor: colors.fireSoft },
  nodeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textFaint },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: spacing(1) },
  lineDone: { backgroundColor: colors.success },
  cardWrap: { flex: 1, marginBottom: spacing(4) },
  card: { gap: spacing(2) },
  dimmed: { opacity: 0.6 },
  struck: { textDecorationLine: 'line-through', color: colors.textDim },
  currentTag: { color: colors.fire },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing(2), marginTop: spacing(1) },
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
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    padding: spacing(4),
    marginLeft: spacing(11),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    borderRadius: radius.lg,
  },
  addIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { color: colors.accent, fontWeight: '600', fontSize: 15 },
});
