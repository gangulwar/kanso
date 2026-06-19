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

const RING_ARC = (C * 248) / 360;
const PIECE_ARC = (C * 82) / 360;

function Mark() {
  const draw = useRef(new Animated.Value(0)).current;
  const settle = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const pieceIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(draw, {
        toValue: 1,
        duration: 700,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.parallel([
        Animated.timing(pieceIn, { toValue: 1, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(settle, { toValue: 1, duration: 130, useNativeDriver: true }),
          Animated.timing(settle, { toValue: 0, duration: 200, useNativeDriver: true }),
        ]),
      ]),
    ]).start(() => {
      haptics.tick();
      Animated.loop(
        Animated.sequence([
          Animated.timing(breathe, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(breathe, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      ).start();
    });
  }, [draw, pieceIn, settle, breathe]);

  const ringOffset = draw.interpolate({ inputRange: [0, 1], outputRange: [RING_ARC, 0] });
  const pieceOpacity = pieceIn.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 1] });
  const pieceScale = settle.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });
  const rest = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] });

  const cx = RING / 2;
  const cy = RING / 2;

  return (
    <Animated.View style={{ width: RING, height: RING, transform: [{ scale: rest }] }}>
      <Svg width={RING} height={RING}>
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={R}
          stroke="#D9D5CC"
          strokeWidth={STROKE}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${RING_ARC} ${C}`}
          strokeDashoffset={ringOffset}
          transform={`rotate(138 ${cx} ${cy})`}
        />
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={R}
          stroke={colors.accent}
          strokeWidth={STROKE}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${PIECE_ARC} ${C}`}
          transform={`rotate(42 ${cx} ${cy})`}
          opacity={pieceOpacity}
          scale={pieceScale}
          origin={`${cx}, ${cy}`}
        />
      </Svg>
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
