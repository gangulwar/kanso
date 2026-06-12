import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Circle } from 'react-native-svg';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { colors, font, serif, spacing } from '../../theme';
import { haptics } from '../../utils/haptics';
import type { RootStackParamList } from '../../app/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RING = 110;
const STROKE = 8;
const R = (RING - STROKE) / 2;
const C = 2 * Math.PI * R;

const RING_ARC = (C * 264) / 360;
const PIECE_ARC = (C * 40) / 360;

function Mark() {
  const draw = useRef(new Animated.Value(0)).current;
  const arrive = useRef(new Animated.Value(0)).current;
  const settle = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(draw, {
        toValue: 1,
        duration: 700,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.spring(arrive, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.timing(settle, { toValue: 1, duration: 130, useNativeDriver: true }),
      Animated.timing(settle, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      haptics.tick();
      Animated.loop(
        Animated.sequence([
          Animated.timing(breathe, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(breathe, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      ).start();
    });
  }, [draw, arrive, settle, breathe]);

  const ringOffset = draw.interpolate({ inputRange: [0, 1], outputRange: [C, C - RING_ARC] });
  const pieceY = arrive.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });
  const pieceOpacity = arrive.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 1] });
  const pulse = settle.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });
  const rest = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] });

  return (
    <Animated.View style={{ width: RING, height: RING, transform: [{ scale: rest }] }}>
      <Svg width={RING} height={RING}>
        <AnimatedCircle
          cx={RING / 2}
          cy={RING / 2}
          r={R}
          stroke="#D9D5CC"
          strokeWidth={STROKE}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${RING_ARC} ${C}`}
          strokeDashoffset={ringOffset}
          transform={`rotate(138 ${RING / 2} ${RING / 2})`}
        />
      </Svg>
      <Animated.View
        style={[
          styles.overlay,
          { opacity: pieceOpacity, transform: [{ translateY: pieceY }, { scale: pulse }] },
        ]}>
        <Svg width={RING} height={RING}>
          <Circle
            cx={RING / 2}
            cy={RING / 2}
            r={R}
            stroke={colors.accent}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${PIECE_ARC} ${C}`}
            transform={`rotate(70 ${RING / 2} ${RING / 2})`}
          />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

function FadeUp({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 600, delay, useNativeDriver: true }).start();
  }, [v, delay]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });
  return <Animated.View style={{ opacity: v, transform: [{ translateY }] }}>{children}</Animated.View>;
}

export function WelcomeScreen({ navigation }: Props) {
  return (
    <Screen>
      <View style={styles.body}>
        <Mark />

        <FadeUp delay={1100}>
          <Text style={styles.wordmark}>KANSO</Text>
        </FadeUp>

        <FadeUp delay={1300}>
          <Text style={[font.display, styles.headline]}>
            Get good enough,{'\n'}without learning everything
          </Text>
        </FadeUp>

        <FadeUp delay={1550}>
          <Text style={[font.dim, styles.subline]}>
            An AI coach maps the few skills between you and your goal — and skips the rest.
          </Text>
        </FadeUp>
      </View>

      <FadeUp delay={1800}>
        <View style={styles.footer}>
          <Button label="Get started" onPress={() => navigation.replace('Onboarding')} />
          <Text style={[font.small, styles.footerNote]}>Takes under a minute</Text>
        </View>
      </FadeUp>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(5) },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  wordmark: {
    fontFamily: serif,
    fontSize: 15,
    letterSpacing: 6,
    color: colors.textDim,
    textAlign: 'center',
  },
  headline: { textAlign: 'center', paddingHorizontal: spacing(2) },
  subline: {
    textAlign: 'center',
    paddingHorizontal: spacing(6),
    maxWidth: 340,
  },
  footer: { paddingBottom: spacing(6), gap: spacing(3) },
  footerNote: { textAlign: 'center' },
});
