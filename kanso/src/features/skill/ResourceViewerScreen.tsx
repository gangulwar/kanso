import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Coffee, PlayCircle } from 'lucide-react-native';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { colors, font, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { fetchSkillContent } from '../../api/client';
import { haptics } from '../../utils/haptics';
import type { RootStackParamList } from '../../app/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'ResourceViewer'>;

const BREW_LABELS = [
  'Brewing your guide…',
  'Steeping the good stuff…',
  'Almost ready…',
  'Just a moment…',
];

function BrewingLoader() {
  const float = useRef(new Animated.Value(0)).current;
  const steam1 = useRef(new Animated.Value(0)).current;
  const steam2 = useRef(new Animated.Value(0)).current;
  const [labelIdx, setLabelIdx] = useState(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: -6, duration: 1200, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ]),
    ).start();

    const steamLoop = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, { toValue: 1, duration: 1000, useNativeDriver: true }),
          Animated.timing(val, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]),
      );
    steamLoop(steam1, 0).start();
    steamLoop(steam2, 500).start();

    const interval = setInterval(() => {
      setLabelIdx(i => (i + 1) % BREW_LABELS.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [float, steam1, steam2]);

  const steamStyle = (val: Animated.Value) => ({
    opacity: val,
    transform: [{ translateY: val.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }],
  });

  return (
    <View style={styles.brewWrap}>
      <View style={styles.steamRow}>
        <Animated.View style={[styles.steamDot, steamStyle(steam1)]} />
        <Animated.View style={[styles.steamDot, styles.steamDotMid, steamStyle(steam2)]} />
        <Animated.View style={[styles.steamDot, steamStyle(steam1)]} />
      </View>
      <Animated.View style={[styles.brewCup, { transform: [{ translateY: float }] }]}>
        <Coffee size={32} color={colors.accent} />
      </Animated.View>
      <Text style={styles.brewLabel}>{BREW_LABELS[labelIdx]}</Text>
      <Text style={[font.small, styles.brewSub]}>Your personalised guide is being prepared</Text>
    </View>
  );
}

type Segment = { text: string; bold: boolean };

function parseSegments(raw: string): Segment[] {
  const parts = raw.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, i) => ({ text: part, bold: i % 2 === 1 }));
}

function ContentLine({ text }: { text: string }) {
  const isBullet = text.startsWith('• ');
  const body = isBullet ? text.slice(2) : text;
  const segments = parseSegments(body);

  const rendered = (
    <Text style={isBullet ? styles.bulletText : styles.paraText}>
      {segments.map((seg, i) =>
        seg.bold
          ? <Text key={i} style={styles.boldText}>{seg.text}</Text>
          : seg.text,
      )}
    </Text>
  );

  if (isBullet) {
    return (
      <View style={styles.bulletRow}>
        <View style={styles.bulletDot} />
        {rendered}
      </View>
    );
  }
  return rendered;
}

function GuideContent({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/);
  return (
    <View style={styles.guideBody}>
      {blocks.map((block, bi) => {
        const lines = block.split('\n').filter(l => l.trim().length > 0);
        return (
          <View key={bi} style={styles.block}>
            {lines.map((line, li) => <ContentLine key={li} text={line.trim()} />)}
          </View>
        );
      })}
    </View>
  );
}

export function ResourceViewerScreen({ route, navigation }: Props) {
  const { skillId, resourceId, resourceKind, resourceTitle } = route.params;
  const plan = useAppStore(s => s.plan);
  const completedResources = useAppStore(s => s.completedResources);
  const markResourceDone = useAppStore(s => s.markResourceDone);
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notReady, setNotReady] = useState(false);

  const isDone = (completedResources[skillId] ?? []).includes(resourceId);

  const handleMarkDone = async () => {
    haptics.success();
    await markResourceDone(skillId, resourceId);
    navigation.goBack();
  };

  useEffect(() => {
    if (resourceKind !== 'guide' || !plan) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let pollTimer: ReturnType<typeof setTimeout> | null = null;

    async function load() {
      if (!plan) return;
      try {
        const result = await fetchSkillContent(plan.id, skillId);
        if (cancelled) return;
        if (result.ready) {
          setContent(result.content);
          setNotReady(false);
          setLoading(false);
        } else {
          setNotReady(true);
          setLoading(false);
          pollTimer = setTimeout(load, 3000);
        }
      } catch {
        if (!cancelled) {
          setNotReady(true);
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [plan, skillId, resourceKind]);

  if (resourceKind === 'video') {
    return (
      <Screen style={styles.videoScreen}>
        <View style={styles.videoPlaceholder}>
          <PlayCircle size={52} color={colors.accent} />
        </View>
        <Text style={[font.title, styles.centeredText]}>{resourceTitle}</Text>
        <View style={styles.videoActions}>
          {isDone ? (
            <Text style={[font.body, styles.doneText]}>Watched</Text>
          ) : (
            <Button label="Mark as Watched" onPress={handleMarkDone} />
          )}
        </View>
      </Screen>
    );
  }

  return (
    <Screen edgeToEdge>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[font.display, styles.title]}>{resourceTitle}</Text>
        {loading || notReady
          ? <BrewingLoader />
          : content
            ? (
              <>
                <GuideContent content={content} />
                <View style={styles.guideActions}>
                  {isDone ? (
                    <Text style={[font.body, styles.doneText]}>Marked as read</Text>
                  ) : (
                    <Button label="Mark as Read" onPress={handleMarkDone} />
                  )}
                </View>
              </>
            )
            : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  videoScreen: { alignItems: 'center', justifyContent: 'center', padding: spacing(6) },
  centeredText: { textAlign: 'center', marginTop: spacing(2) },
  videoPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(4),
  },
  videoActions: { marginTop: spacing(6), width: '100%' },
  guideActions: { marginTop: spacing(4) },
  doneText: { textAlign: 'center', color: colors.success, fontWeight: '600' },
  content: { padding: spacing(5), gap: spacing(4) },
  title: { lineHeight: 38 },

  brewWrap: {
    alignItems: 'center',
    paddingVertical: spacing(10),
    gap: spacing(3),
  },
  steamRow: {
    flexDirection: 'row',
    gap: spacing(3),
    height: 16,
    alignItems: 'flex-end',
    marginBottom: spacing(1),
  },
  steamDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.textFaint,
  },
  steamDotMid: { marginBottom: 4 },
  brewCup: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brewLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing(2),
  },
  brewSub: {
    textAlign: 'center',
    paddingHorizontal: spacing(8),
  },

  guideBody: { gap: spacing(4) },
  block: { gap: spacing(2) },
  paraText: { fontSize: 15, lineHeight: 24, color: colors.text },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing(2.5) },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
    marginTop: 9,
    flexShrink: 0,
  },
  bulletText: { flex: 1, fontSize: 15, lineHeight: 24, color: colors.text },
  boldText: { fontWeight: '700', color: colors.text },
});
