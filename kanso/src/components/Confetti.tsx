import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet } from 'react-native';
import { colors } from '../theme';

const PALETTE = [colors.accent, colors.gold, colors.fire, colors.success, '#7E9C90'];
const COUNT = 26;

interface Props {
  trigger: number;
}

interface Piece {
  x: number;
  size: number;
  color: string;
  rotate: string;
  delay: number;
  duration: number;
  drift: number;
}

export function Confetti({ trigger }: Props) {
  const progress = useRef(new Animated.Value(0)).current;
  const { width, height } = Dimensions.get('window');

  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: COUNT }, (_, i) => ({
        x: (i / COUNT) * width + ((i * 37) % 40) - 20,
        size: 6 + ((i * 13) % 7),
        color: PALETTE[i % PALETTE.length],
        rotate: `${(i * 47) % 360}deg`,
        delay: (i * 23) % 240,
        duration: 1400 + ((i * 53) % 600),
        drift: ((i * 31) % 80) - 40,
      })),
    [width],
  );

  useEffect(() => {
    if (!trigger) return;
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 2000,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [trigger, progress]);

  if (!trigger) return null;

  return (
    <Animated.View style={styles.layer} pointerEvents="none">
      {pieces.map((p, i) => {
        const translateY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [-40 - p.delay, height + 40],
        });
        const translateX = progress.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [p.x, p.x + p.drift, p.x + p.drift * 1.6],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.75, 1],
          outputRange: [1, 1, 0],
        });
        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${360 + ((i * 97) % 360)}deg`],
        });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size * 0.55,
              borderRadius: 1.5,
              backgroundColor: p.color,
              opacity,
              transform: [{ translateX }, { translateY }, { rotate }],
            }}
          />
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, position: 'absolute', zIndex: 20 },
});
