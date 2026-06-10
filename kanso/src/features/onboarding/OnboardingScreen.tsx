import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../../components/Screen';
import { TypingDots } from '../../components/TypingDots';
import { FadeInView } from '../../components/FadeInView';
import { PressableScale } from '../../components/PressableScale';
import { colors, radius, spacing } from '../../theme';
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

export function OnboardingScreen({ navigation }: Props) {
  const setAnswers = useAppStore(s => s.setAnswers);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [botTyping, setBotTyping] = useState(true);
  const [draft, setDraft] = useState('');
  const answersRef = useRef<Partial<OnboardingAnswers>>({});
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
        const answers = answersRef.current as OnboardingAnswers;
        setAnswers(answers);
        navigation.replace('BuildingPlan');
      }, 2400);
      return () => {
        cancel();
        clearTimeout(nav);
      };
    }
    return pushBot(step.question(answersRef.current));
  }, [stepIndex, done, step, pushBot, navigation, setAnswers]);

  useEffect(() => {
    const timer = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(timer);
  }, [messages, botTyping]);

  const answer = (raw: string) => {
    const text = raw.trim();
    if (!text || botTyping || done) return;
    answersRef.current[step.key] = clean(text);
    setMessages(prev => [...prev, { id: `user-${prev.length}`, from: 'user', text }]);
    setDraft('');
    setStepIndex(i => i + 1);
  };

  return (
    <Screen edgeToEdge>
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
              <View style={[styles.bubble, item.from === 'user' ? styles.userBubble : styles.botBubble]}>
                <Text style={styles.bubbleText}>{item.text}</Text>
              </View>
            </FadeInView>
          )}
          ListFooterComponent={
            botTyping ? (
              <View style={[styles.bubble, styles.botBubble]}>
                <TypingDots />
              </View>
            ) : null
          }
        />

        {!botTyping && !done && (
          <FadeInView style={styles.inputArea}>
            <View style={styles.chips}>
              {step.chips(answersRef.current).map(chip => (
                <PressableScale key={chip} onPress={() => answer(chip)} style={styles.chip}>
                  <Text style={styles.chipText}>{chip}</Text>
                </PressableScale>
              ))}
            </View>
            {step.freeText && (
              <TextInput
                style={styles.input}
                value={draft}
                onChangeText={setDraft}
                placeholder={step.placeholder}
                placeholderTextColor={colors.textFaint}
                returnKeyType="send"
                onSubmitEditing={() => answer(draft)}
              />
            )}
          </FadeInView>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: spacing(5), gap: spacing(3), flexGrow: 1, justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '82%',
    borderRadius: radius.lg,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    marginBottom: spacing(2),
  },
  botBubble: {
    backgroundColor: colors.surfaceAlt,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: radius.sm,
  },
  userBubble: {
    backgroundColor: colors.accent,
    alignSelf: 'flex-end',
    borderBottomRightRadius: radius.sm,
  },
  bubbleText: { color: colors.text, fontSize: 15, lineHeight: 21 },
  inputArea: { padding: spacing(5), paddingTop: 0, gap: spacing(3) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(2.5),
  },
  chipText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing(4),
    height: 48,
    color: colors.text,
    fontSize: 15,
  },
});
