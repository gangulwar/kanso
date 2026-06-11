import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Scissors, Sparkles, Target } from 'lucide-react-native';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { FadeInView } from '../../components/FadeInView';
import { colors, font, radius, serif, spacing } from '../../theme';
import type { RootStackParamList } from '../../app/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

const VALUE_PROPS = [
  { Icon: Target, title: 'Built around your goal', body: 'Not a curriculum. A straight line to “good enough”.' },
  { Icon: Scissors, title: 'The noise, removed', body: 'Five to eight skills. Everything else gets cut.' },
  { Icon: Sparkles, title: 'Adapts when you struggle', body: 'Too hard? The path reshapes itself around you.' },
];

function Halo() {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 2200, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] });
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0.15] });

  return (
    <View style={styles.badgeWrap}>
      <Animated.View style={[styles.halo, { opacity, transform: [{ scale }] }]} />
      <View style={styles.badge}>
        <Sparkles size={26} color="#fff" />
      </View>
    </View>
  );
}

export function WelcomeScreen({ navigation }: Props) {
  return (
    <Screen>
      <View style={styles.hero}>
        <FadeInView delay={100}>
          <Halo />
        </FadeInView>
        <FadeInView delay={250}>
          <Text style={styles.wordmark}>HobbyOS</Text>
        </FadeInView>
        <FadeInView delay={400}>
          <Text style={[font.display, styles.headline]}>
            Get good enough,{'\n'}without learning everything
          </Text>
        </FadeInView>
      </View>

      <View style={styles.props}>
        {VALUE_PROPS.map(({ Icon, title, body }, i) => (
          <FadeInView key={title} delay={600 + i * 150} style={styles.propRow}>
            <View style={styles.propIcon}>
              <Icon size={17} color={colors.accent} />
            </View>
            <View style={styles.propText}>
              <Text style={[font.body, styles.propTitle]}>{title}</Text>
              <Text style={font.dim}>{body}</Text>
            </View>
          </FadeInView>
        ))}
      </View>

      <FadeInView delay={1150} style={styles.footer}>
        <Button label="Get started" onPress={() => navigation.replace('Onboarding')} />
        <Text style={[font.small, styles.footerNote]}>Takes under a minute</Text>
      </FadeInView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(4) },
  badgeWrap: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
  halo: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  badge: {
    width: 68,
    height: 68,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: serif,
    fontSize: 16,
    letterSpacing: 4,
    textTransform: 'uppercase',
    color: colors.textDim,
    textAlign: 'center',
  },
  headline: { textAlign: 'center' },
  props: { gap: spacing(5), paddingBottom: spacing(8) },
  propRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing(3) },
  propIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  propText: { flex: 1, gap: 2 },
  propTitle: { fontWeight: '700' },
  footer: { paddingBottom: spacing(6), gap: spacing(3) },
  footerNote: { textAlign: 'center' },
});
