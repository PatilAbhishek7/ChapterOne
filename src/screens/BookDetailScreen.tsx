import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
  TextInput,
  Dimensions,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import ProgressArc from '../components/ProgressArc';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { useImageColors } from '../hooks/useImageColors';
import {
  Book,
  getProgressPercent,
  formatAuthors,
  formatDate,
  truncateText,
} from '../utils/helpers';
import {
  addBook,
  updateBook,
  deleteBook,
  updateReadingProgress,
  getBookById,
} from '../storage/bookStorage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HERO_HEIGHT = SCREEN_HEIGHT * 0.45;

const BookDetailScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const { book: initialBook, isPreview } = route.params;
  const [book, setBook] = useState<Book>(initialBook);
  const [showPageInput, setShowPageInput] = useState(false);
  const [pageInput, setPageInput] = useState('');
  const [showDescription, setShowDescription] = useState(false);

  const { colors } = useImageColors(book.coverUrl);
  const progress = getProgressPercent(book);

  // Reload book data when screen focused (for when progress is updated elsewhere)
  useFocusEffect(
    useCallback(() => {
      if (!isPreview && book.id) {
        getBookById(book.id).then((b) => {
          if (b) setBook(b);
        });
      }
    }, [book.id, isPreview]),
  );

  const handleAddToLibrary = async () => {
    try {
      await addBook(book);
      Alert.alert('Added! 📚', `"${book.title}" is now in your library.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add book.');
    }
  };

  const handleUpdateProgress = async () => {
    const pages = parseInt(pageInput, 10);
    if (isNaN(pages) || pages < 0) {
      Alert.alert('Invalid', 'Please enter a valid page number.');
      return;
    }
    if (pages > book.pageCount) {
      Alert.alert('Invalid', `Page count cannot exceed ${book.pageCount}.`);
      return;
    }
    try {
      const updated = await updateReadingProgress(book.id, pages);
      if (updated) {
        setBook(updated);
        if (updated.status === 'finished') {
          Alert.alert('Congratulations! 🎉', `You've finished "${book.title}"!`);
        }
      }
      setShowPageInput(false);
      setPageInput('');
    } catch (error) {
      Alert.alert('Error', 'Failed to update progress.');
    }
  };

  const handleStartReading = async () => {
    const updatedBook = { ...book, status: 'reading' as const };
    await updateBook(updatedBook);
    setBook(updatedBook);
  };

  const handleMarkFinished = async () => {
    Alert.alert(
      'Finish Book',
      `Mark "${book.title}" as finished?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Finished!',
          onPress: async () => {
            const updatedBook = {
              ...book,
              status: 'finished' as const,
              pagesRead: book.pageCount,
              finishedAt: new Date().toISOString(),
            };
            await updateBook(updatedBook);
            setBook(updatedBook);
          },
        },
      ],
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Remove Book',
      `Remove "${book.title}" from your library?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await deleteBook(book.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const accentColor = colors.vibrant || Colors.amber;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <Animated.View
          entering={FadeIn.duration(500)}
          style={[
            styles.heroContainer,
            { backgroundColor: colors.darkMuted || Colors.surface },
          ]}>
          {/* Gradient overlay */}
          <View style={styles.heroOverlay} />

          {/* Back button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          {/* Cover */}
          <Animated.View
            entering={FadeInUp.delay(200).duration(500).springify()}
            style={styles.coverWrapper}>
            {book.coverUrl ? (
              <Image
                source={{ uri: book.coverUrl }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.coverPlaceholder}>
                <Text style={styles.coverPlaceholderEmoji}>📖</Text>
              </View>
            )}
          </Animated.View>
        </Animated.View>

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Title & Author */}
          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <Text style={styles.title}>{book.title}</Text>
            <Text style={styles.authors}>{formatAuthors(book.authors)}</Text>
            {book.publishedDate && (
              <Text style={styles.meta}>
                {book.publisher ? `${book.publisher} · ` : ''}
                {book.publishedDate.substring(0, 4)}
                {book.pageCount > 0 ? ` · ${book.pageCount} pages` : ''}
              </Text>
            )}
          </Animated.View>

          {/* Categories */}
          {book.categories && book.categories.length > 0 && (
            <Animated.View
              entering={FadeInDown.delay(350).duration(400)}
              style={styles.categoryRow}>
              {book.categories.slice(0, 3).map((cat, i) => (
                <View
                  key={i}
                  style={[
                    styles.categoryBadge,
                    { backgroundColor: `${accentColor}20` },
                  ]}>
                  <Text style={[styles.categoryText, { color: accentColor }]}>
                    {cat}
                  </Text>
                </View>
              ))}
            </Animated.View>
          )}

          {/* Progress Section (non-preview) */}
          {!isPreview && book.status !== 'want-to-read' && (
            <Animated.View
              entering={FadeInDown.delay(400).duration(400)}
              style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.sectionTitle}>Reading Progress</Text>
                <ProgressArc
                  progress={progress}
                  size={56}
                  strokeWidth={4}
                  progressColor={accentColor}>
                  <Text style={[styles.progressPercent, { color: accentColor }]}>
                    {progress}%
                  </Text>
                </ProgressArc>
              </View>
              <View style={styles.progressBar}>
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${progress}%`,
                        backgroundColor: accentColor,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.progressLabel}>
                  {book.pagesRead} of {book.pageCount} pages
                </Text>
              </View>

              {/* Update progress */}
              {book.status === 'reading' && (
                <View style={styles.updateSection}>
                  {showPageInput ? (
                    <View style={styles.pageInputRow}>
                      <TextInput
                        style={styles.pageInput}
                        placeholder={`Page (0-${book.pageCount})`}
                        placeholderTextColor={Colors.textMuted}
                        keyboardType="number-pad"
                        value={pageInput}
                        onChangeText={setPageInput}
                        autoFocus
                        selectionColor={accentColor}
                      />
                      <TouchableOpacity
                        style={[
                          styles.updateButton,
                          { backgroundColor: accentColor },
                        ]}
                        onPress={handleUpdateProgress}>
                        <Text style={styles.updateButtonText}>Update</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => {
                          setShowPageInput(false);
                          setPageInput('');
                        }}>
                        <Text style={styles.cancelButtonText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[
                        styles.updateProgressButton,
                        { borderColor: accentColor },
                      ]}
                      onPress={() => setShowPageInput(true)}>
                      <Text
                        style={[
                          styles.updateProgressButtonText,
                          { color: accentColor },
                        ]}>
                        Update Progress
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </Animated.View>
          )}

          {/* Description */}
          {book.description ? (
            <Animated.View
              entering={FadeInDown.delay(500).duration(400)}
              style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description} numberOfLines={showDescription ? undefined : 4}>
                {book.description.replace(/<[^>]+>/g, '')}
              </Text>
              {book.description.length > 200 && (
                <TouchableOpacity
                  onPress={() => setShowDescription(!showDescription)}>
                  <Text style={[styles.showMoreText, { color: accentColor }]}>
                    {showDescription ? 'Show less' : 'Show more'}
                  </Text>
                </TouchableOpacity>
              )}
            </Animated.View>
          ) : null}

          {/* Book Details */}
          <Animated.View
            entering={FadeInDown.delay(600).duration(400)}
            style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Details</Text>
            {book.isbn ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>ISBN</Text>
                <Text style={styles.detailValue}>{book.isbn}</Text>
              </View>
            ) : null}
            {book.publisher ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Publisher</Text>
                <Text style={styles.detailValue}>{book.publisher}</Text>
              </View>
            ) : null}
            {book.publishedDate ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Published</Text>
                <Text style={styles.detailValue}>{book.publishedDate}</Text>
              </View>
            ) : null}
            {book.pageCount > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Pages</Text>
                <Text style={styles.detailValue}>{book.pageCount}</Text>
              </View>
            )}
            {book.addedAt && !isPreview && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Added</Text>
                <Text style={styles.detailValue}>
                  {formatDate(book.addedAt)}
                </Text>
              </View>
            )}
            {book.finishedAt && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Finished</Text>
                <Text style={styles.detailValue}>
                  {formatDate(book.finishedAt)}
                </Text>
              </View>
            )}
          </Animated.View>

          {/* Action Buttons */}
          <Animated.View
            entering={FadeInDown.delay(700).duration(400)}
            style={styles.actionsSection}>
            {isPreview ? (
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: accentColor }]}
                onPress={handleAddToLibrary}>
                <Text style={styles.primaryButtonText}>
                  Add to Library
                </Text>
              </TouchableOpacity>
            ) : (
              <>
                {book.status === 'want-to-read' && (
                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      { backgroundColor: accentColor },
                    ]}
                    onPress={handleStartReading}>
                    <Text style={styles.primaryButtonText}>
                      Start Reading
                    </Text>
                  </TouchableOpacity>
                )}
                {book.status === 'reading' && (
                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      { backgroundColor: Colors.success },
                    ]}
                    onPress={handleMarkFinished}>
                    <Text style={styles.primaryButtonText}>
                      Mark as Finished ✓
                    </Text>
                  </TouchableOpacity>
                )}
                {book.status === 'finished' && (
                  <View style={styles.finishedBanner}>
                    <Text style={styles.finishedBannerEmoji}>🎉</Text>
                    <Text style={styles.finishedBannerText}>
                      You've completed this book!
                    </Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={handleDelete}>
                  <Text style={styles.deleteButtonText}>
                    Remove from Library
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroContainer: {
    height: HERO_HEIGHT,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: Spacing.xxl,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  backIcon: {
    fontSize: 20,
    color: Colors.white,
  },
  coverWrapper: {
    width: 140,
    height: 210,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverPlaceholderEmoji: {
    fontSize: 48,
  },
  contentContainer: {
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.xxl,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  authors: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  meta: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xxl,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
  },
  categoryText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  progressSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xxl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
  },
  progressPercent: {
    ...Typography.caption,
    fontWeight: '700',
    fontSize: 12,
  },
  progressBar: {
    marginBottom: Spacing.lg,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: Colors.progressTrack,
    borderRadius: 3,
    marginBottom: Spacing.xs,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 6,
    borderRadius: 3,
  },
  progressLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
  },
  updateSection: {
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingTop: Spacing.lg,
  },
  pageInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  pageInput: {
    flex: 1,
    height: 44,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    ...Typography.body,
    color: Colors.textPrimary,
  },
  updateButton: {
    height: 44,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateButtonText: {
    ...Typography.button,
    color: Colors.background,
  },
  cancelButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: Colors.textTertiary,
  },
  updateProgressButton: {
    borderWidth: 1.5,
    borderRadius: BorderRadius.md,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateProgressButtonText: {
    ...Typography.button,
  },
  descriptionSection: {
    marginBottom: Spacing.xxl,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    lineHeight: 24,
  },
  showMoreText: {
    ...Typography.button,
    marginTop: Spacing.sm,
  },
  detailsSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xxl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  detailLabel: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
  },
  detailValue: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '500',
    maxWidth: '60%',
    textAlign: 'right',
  },
  actionsSection: {
    gap: Spacing.md,
  },
  primaryButton: {
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    ...Typography.button,
    color: Colors.background,
    fontSize: 16,
  },
  finishedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.successMuted,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  finishedBannerEmoji: {
    fontSize: 20,
  },
  finishedBannerText: {
    ...Typography.subtitle,
    color: Colors.success,
  },
  deleteButton: {
    height: 44,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.errorMuted,
  },
  deleteButtonText: {
    ...Typography.button,
    color: Colors.error,
  },
});

export default BookDetailScreen;
