import React, { useEffect, useRef } from "react";
import { Animated, Easing, ViewStyle, StyleProp } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme";

// Simple entrance fade + translateY, replacing framer-motion's initial/animate.
export function FadeInView({
  children,
  style,
  translateY = 10,
  delay = 0,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  translateY?: number;
  delay?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(translateY)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 250, delay, useNativeDriver: true }),
      Animated.timing(ty, { toValue: 0, duration: 250, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return <Animated.View style={[{ opacity, transform: [{ translateY: ty }] }, style]}>{children}</Animated.View>;
}

// Continuously rotating ring used for the upload spinner.
export function Spinner({ size = 48 }: { size?: number }) {
  const rot = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rot, { toValue: 1, duration: 800, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);

  const spin = rot.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 2,
        borderColor: colors.cyan,
        borderTopColor: "transparent",
        transform: [{ rotate: spin }],
      }}
    />
  );
}

// Horizontal scan line sweeping top-to-bottom over the analyzed image.
export function ScanningLine({ height }: { height: number }) {
  const top = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(top, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(top, { toValue: 0, duration: 1100, easing: Easing.linear, useNativeDriver: true }),
      ])
    ).start();
  }, [height]);

  const translateY = top.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, height - 2)] });

  return (
    <Animated.View style={{ position: "absolute", left: 0, right: 0, height: 2, transform: [{ translateY }] }}>
      <LinearGradient
        colors={[colors.cyan, colors.orange]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ height: 2 }}
      />
    </Animated.View>
  );
}

// Pulsing dot used in the analysis step list.
export function PulseDot({ color, delay = 0 }: { color: string; delay?: number }) {
  const op = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(op, { toValue: 1, duration: 600, delay, useNativeDriver: true }),
        Animated.timing(op, { toValue: 0.3, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, opacity: op }} />;
}
