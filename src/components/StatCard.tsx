import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';

interface StatCardProps {
  label: string;
  value: string | number;
  emoji: string;
  delay?: number;
  accentColor?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  emoji,
  delay = 0,
  accentColor = Colors.amber,
}) => {
  return (
    <Animated.View
      entering={FadeInUp.delay(delay).duration(500).springify()}
      style={styles.card}>
      <View style={[styles.emojiContainer, { backgroundColor: `${accentColor}15` }]}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
      <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    minHeight: 120,
    justifyContent: 'center',
  },
  emojiContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  emoji: {
    fontSize: 18,
  },
  value: {
    ...Typography.number,
    fontSize: 24,
    marginBottom: 2,
  },
  label: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
});

export default StatCard;
