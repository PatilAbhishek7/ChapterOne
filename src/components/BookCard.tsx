import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import ProgressArc from './ProgressArc';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { Book, getProgressPercent, formatAuthors } from '../utils/helpers';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;
const COVER_HEIGHT = CARD_WIDTH * 1.45;

interface BookCardProps {
  book: Book;
  index: number;
  onPress: (book: Book) => void;
}

const BookCard: React.FC<BookCardProps> = ({ book, index, onPress }) => {
  const scale = useSharedValue(1);
  const progress = getProgressPercent(book);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 80).duration(400).springify()}
      style={[styles.cardContainer, animatedStyle]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onPress(book)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.card}>
        {/* Cover Image */}
        <View style={styles.coverContainer}>
          {book.coverUrl ? (
            <Image
              source={{ uri: book.coverUrl }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholderCover}>
              <Text style={styles.placeholderEmoji}>📚</Text>
              <Text style={styles.placeholderTitle} numberOfLines={2}>
                {book.title}
              </Text>
            </View>
          )}
          {/* Progress overlay */}
          {book.status === 'reading' && (
            <View style={styles.progressOverlay}>
              <ProgressArc progress={progress} size={40} strokeWidth={3}>
                <Text style={styles.progressText}>{progress}%</Text>
              </ProgressArc>
            </View>
          )}
          {/* Finished badge */}
          {book.status === 'finished' && (
            <View style={styles.finishedBadge}>
              <Text style={styles.finishedEmoji}>✓</Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.title} numberOfLines={2}>
            {book.title}
          </Text>
          <Text style={styles.author} numberOfLines={1}>
            {formatAuthors(book.authors)}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: CARD_WIDTH,
    marginBottom: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  coverContainer: {
    width: '100%',
    height: COVER_HEIGHT,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  placeholderCover: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  placeholderEmoji: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  placeholderTitle: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  progressOverlay: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(26, 20, 18, 0.85)',
    borderRadius: BorderRadius.round,
    padding: 2,
  },
  progressText: {
    ...Typography.caption,
    color: Colors.amber,
    fontSize: 9,
    fontWeight: '700',
  },
  finishedBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.round,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishedEmoji: {
    fontSize: 12,
    color: Colors.white,
    fontWeight: '700',
  },
  infoContainer: {
    padding: Spacing.md,
  },
  title: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },
  author: {
    ...Typography.caption,
    color: Colors.textTertiary,
  },
});

export default React.memo(BookCard);
