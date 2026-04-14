import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Colors, Typography, Spacing } from '../theme';

const EmptyState: React.FC<{
  title?: string;
  subtitle?: string;
  emoji?: string;
}> = ({
  title = 'Your bookshelf is empty',
  subtitle = 'Start by searching for books or scanning a barcode',
  emoji = '📖',
}) => {
  return (
    <Animated.View entering={FadeIn.duration(600)} style={styles.container}>
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <View style={styles.decorativeLine} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxxl,
    paddingBottom: 100,
  },
  emojiContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.amberSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxl,
  },
  emoji: {
    fontSize: 44,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 22,
  },
  decorativeLine: {
    width: 40,
    height: 3,
    backgroundColor: Colors.amberMuted,
    borderRadius: 2,
    marginTop: Spacing.xxl,
  },
});

export default EmptyState;
