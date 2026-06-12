import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowUp, Sparkles } from 'lucide-react-native';
import { Screen } from '../../components/Screen';
import { TypingDots } from '../../components/TypingDots';
import { FadeInView } from '../../components/FadeInView';
import { PressableScale } from '../../components/PressableScale';
import { colors, font, radius, shadow, spacing } from '../../theme';
import { checkHobby, type HobbyCheckResult } from '../../api/client';
import { useAppStore } from '../../store/useAppStore';
import type { OnboardingAnswers } from '../../types';
import type { RootStackParamList } from '../../app/RootNavigator';
import { OUTRO, STEPS, clean } from './script';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

interface Message {
  id: string;
  from: 'bot' | 'user';
  text: string;
}

function CoachAvatar({ size = 30 }: { size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Sparkles size={size * 0.5} color="#fff" />
    </View>
  );
}

function StepProgress({ step }: { step: number }) {
  return (
    <View style={styles.progressRow}>
      {STEPS.map((_, i) => (
        <ProgressSegment key={i} filled={i < step} />
      ))}
    </View>
  );
}

function ProgressSegment({ filled }: { filled: boolean }) {
  const anim = useRef(new Animated.Value(filled ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: filled ? 1 : 0, duration: 350, useNativeDriver: false }).start();
  }, [filled, anim]);
  const backgroundColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.surfaceAlt, colors.accent],
  });
  return <Animated.View style={[styles.progressSegment, { backgroundColor }]} />;
}

export function OnboardingScreen({ navigation }: Props) {
  const setAnswers = useAppStore(s => s.setAnswers);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [botTyping, setBotTyping] = useState(true);
  const [draft, setDraft] = useState('');
  const answersRef = useRef<Partial<OnboardingAnswers>>({});
  const goalExtrasRef = useRef<{ question?: string; chips?: string[] }>({});
  const listRef = useRef<FlatList<Message>>(null);

  const step = STEPS[stepIndex];
  const done = stepIndex >= STEPS.length;

  const pushBot = useCallback((text: string) => {
    setBotTyping(true);
    const timer = setTimeout(() => {
      setMessages(prev => [...prev, { id: `bot-${prev.length}`, from: 'bot', text }]);
      setBotTyping(false);
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (done) {
      const cancel = pushBot(OUTRO);
      const nav = setTimeout(() => {
        setAnswers(answersRef.current as OnboardingAnswers);
        navigation.replace('BuildingPlan');
      }, 2400);
      return () => {
        cancel();
        clearTimeout(nav);
      };
    }
    const question =
      step.key === 'goal' && goalExtrasRef.current.question
        ? goalExtrasRef.current.question
        : step.question(answersRef.current);
    return pushBot(question);
  }, [stepIndex, done, step, pushBot, navigation, setAnswers]);

  useEffect(() => {
    const timer = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(timer);
  }, [messages, botTyping]);

  const answer = async (raw: string) => {
    const text = raw.trim();
    if (!text || botTyping || done) return;
    const value = clean(text);
    setMessages(prev => [...prev, { id: `user-${prev.length}`, from: 'user', text }]);
    setDraft('');

    if (step.key === 'hobby') {
      setBotTyping(true);
      const verdict = await checkHobby(value).catch((): HobbyCheckResult => ({ valid: true }));
      if (!verdict.valid) {
        pushBot(verdict.reason ?? `Hmm, “${value}” doesn’t look like something I can coach. Try a hobby like guitar or chess?`);
        return;
      }
      goalExtrasRef.current = {
        question: verdict.goalQuestion,
        chips: verdict.goalChips?.length === 3 ? verdict.goalChips : undefined,
      };
      setBotTyping(false);
    }

    answersRef.current[step.key] = value;
    setStepIndex(i => i + 1);
  };

  return (
    <Screen edgeToEdge>
      <View style={styles.header}>
        <CoachAvatar size={38} />
        <View style={styles.headerText}>
          <Text style={font.heading}>Your Coach</Text>
          <Text style={font.small}>Building a path that skips the noise</Text>
        </View>
      </View>
      <StepProgress step={stepIndex} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={m => m.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <FadeInView>
              <View style={[styles.messageRow, item.from === 'user' && styles.messageRowUser]}>
                {item.from === 'bot' && <CoachAvatar size={26} />}
                <View style={[styles.bubble, item.from === 'user' ? styles.userBubble : styles.botBubble]}>
                  <Text style={[styles.bubbleText, item.from === 'user' && styles.userBubbleText]}>
                    {item.text}
                  </Text>
                </View>
              </View>
            </FadeInView>
          )}
          ListFooterComponent={
            botTyping ? (
              <View style={styles.messageRow}>
                <CoachAvatar size={26} />
                <View style={[styles.bubble, styles.botBubble]}>
                  <TypingDots />
                </View>
              </View>
            ) : null
          }
        />

        {!botTyping && !done && (
          <FadeInView style={styles.inputArea}>
            <View style={styles.chips}>
              {(step.key === 'goal' && goalExtrasRef.current.chips
                ? goalExtrasRef.current.chips
                : step.chips(answersRef.current)
              ).map(chip => (
                <PressableScale key={chip} onPress={() => answer(chip)} style={styles.chip}>
                  <Text style={styles.chipText}>{chip}</Text>
                </PressableScale>
              ))}
            </View>
            {step.freeText && (
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder={step.placeholder}
                  placeholderTextColor={colors.textFaint}
                  returnKeyType="send"
                  onSubmitEditing={() => answer(draft)}
                />
                <PressableScale
                  onPress={() => answer(draft)}
                  style={[styles.send, !draft.trim() && styles.sendDisabled]}>
                  <ArrowUp size={18} color="#fff" />
                </PressableScale>
              </View>
            )}
          </FadeInView>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    paddingHorizontal: spacing(5),
    paddingTop: spacing(3),
    paddingBottom: spacing(4),
  },
  headerText: { gap: 1 },
  avatar: { backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  progressRow: {
    flexDirection: 'row',
    gap: spacing(2),
    paddingHorizontal: spacing(5),
    paddingBottom: spacing(2),
  },
  progressSegment: { flex: 1, height: 3, borderRadius: radius.full },
  list: { padding: spacing(5), gap: spacing(1), flexGrow: 1, justifyContent: 'flex-end' },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing(2),
    marginBottom: spacing(3),
  },
  messageRowUser: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '78%',
    borderRadius: radius.lg,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
  },
  botBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: radius.sm,
    ...shadow,
  },
  userBubble: {
    backgroundColor: colors.accent,
    borderBottomRightRadius: radius.sm,
  },
  bubbleText: { color: colors.text, fontSize: 15, lineHeight: 21 },
  userBubbleText: { color: '#fff' },
  inputArea: { padding: spacing(5), paddingTop: spacing(2), gap: spacing(3) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(2.5),
    ...shadow,
  },
  chipText: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  inputRow: { flexDirection: 'row', gap: spacing(2), alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing(4),
    height: 48,
    color: colors.text,
    fontSize: 15,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
});
