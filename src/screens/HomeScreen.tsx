import React, { useCallback, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  Dimensions,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import BookCard from '../components/BookCard';
import EmptyState from '../components/EmptyState';
import ProgressArc from '../components/ProgressArc';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { Book, getGreeting, getProgressPercent } from '../utils/helpers';
import { getAllBooks, getStats } from '../storage/bookStorage';
import type { ReadingStats } from '../utils/helpers';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [stats, setStats] = useState<ReadingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const allBooks = await getAllBooks();
      setBooks(allBooks);
      const currentStats = await getStats();
      setStats(currentStats);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const filteredBooks = books.filter((book) => {
    if (activeFilter === 'all') return true;
    return book.status === activeFilter;
  });

  const currentlyReading = books.filter((b) => b.status === 'reading');
  const greeting = getGreeting();

  const renderHeader = () => (
    <View style={styles.headerSection}>
      {/* Greeting */}
      <Animated.View entering={FadeIn.duration(600)} style={styles.greetingContainer}>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.appTitle}>ChapterOne</Text>
      </Animated.View>

      {/* Currently Reading Card */}
      {currentlyReading.length > 0 && (
        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          <TouchableOpacity
            style={styles.currentReadCard}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('BookDetail', { book: currentlyReading[0] })
            }>
            <View style={styles.currentReadLeft}>
              <Text style={styles.currentReadLabel}>Currently Reading</Text>
              <Text style={styles.currentReadTitle} numberOfLines={2}>
                {currentlyReading[0].title}
              </Text>
              <Text style={styles.currentReadAuthor} numberOfLines={1}>
                {currentlyReading[0].authors?.join(', ') || 'Unknown'}
              </Text>
              <View style={styles.currentReadProgress}>
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${getProgressPercent(currentlyReading[0])}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.progressLabel}>
                  {currentlyReading[0].pagesRead}/{currentlyReading[0].pageCount} pages
                </Text>
              </View>
            </View>
            <View style={styles.currentReadRight}>
              <ProgressArc
                progress={getProgressPercent(currentlyReading[0])}
                size={72}
                strokeWidth={5}
                progressColor={Colors.amber}>
                <Text style={styles.arcPercent}>
                  {getProgressPercent(currentlyReading[0])}%
                </Text>
              </ProgressArc>
            </View>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Quick Stats Row */}
      {stats && books.length > 0 && (
        <Animated.View
          entering={FadeInDown.delay(300).duration(500)}
          style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>{books.length}</Text>
            <Text style={styles.quickStatLabel}>Books</Text>
          </View>
          <View style={styles.quickStatDivider} />
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>{stats.totalPagesRead}</Text>
            <Text style={styles.quickStatLabel}>Pages</Text>
          </View>
          <View style={styles.quickStatDivider} />
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>
              {stats.currentStreak}
            </Text>
            <Text style={styles.quickStatLabel}>Day Streak</Text>
          </View>
        </Animated.View>
      )}

      {/* Filter Tabs */}
      {books.length > 0 && (
        <Animated.View
          entering={FadeInDown.delay(400).duration(500)}
          style={styles.filterContainer}>
          {[
            { key: 'all', label: 'All' },
            { key: 'reading', label: 'Reading' },
            { key: 'finished', label: 'Finished' },
            { key: 'want-to-read', label: 'Wishlist' },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterTab,
                activeFilter === filter.key && styles.filterTabActive,
              ]}
              onPress={() => setActiveFilter(filter.key)}>
              <Text
                style={[
                  styles.filterTabText,
                  activeFilter === filter.key && styles.filterTabTextActive,
                ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}
    </View>
  );

  const renderBook = ({ item, index }: { item: Book; index: number }) => (
    <BookCard
      book={item}
      index={index}
      onPress={(book) => navigation.navigate('BookDetail', { book })}
    />
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {books.length === 0 && !loading ? (
        <View style={styles.emptyContainer}>
          {renderHeader()}
          <EmptyState
            title="Your bookshelf awaits"
            subtitle="Tap the search icon to find books or scan a barcode to add one instantly"
            emoji="📚"
          />
        </View>
      ) : (
        <FlatList
          data={filteredBooks}
          renderItem={renderBook}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            !loading ? (
              <EmptyState
                title="No books here"
                subtitle="Try a different filter"
                emoji="🔍"
              />
            ) : null
          }
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={loadData}
              tintColor={Colors.amber}
              colors={[Colors.amber]}
              progressBackgroundColor={Colors.surface}
            />
          }
        />
      )}

      {/* FAB - Search */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Search')}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  emptyContainer: {
    flex: 1,
  },
  headerSection: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
  },
  greetingContainer: {
    marginBottom: Spacing.xxl,
  },
  greeting: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    marginBottom: 4,
  },
  appTitle: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  currentReadCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  currentReadLeft: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  currentReadLabel: {
    ...Typography.label,
    color: Colors.amber,
    marginBottom: Spacing.sm,
  },
  currentReadTitle: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  currentReadAuthor: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    marginBottom: Spacing.md,
  },
  currentReadProgress: {
    marginTop: 'auto',
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: Colors.progressTrack,
    borderRadius: 2,
    marginBottom: Spacing.xs,
  },
  progressBarFill: {
    height: 4,
    backgroundColor: Colors.amber,
    borderRadius: 2,
  },
  progressLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
    fontSize: 10,
  },
  currentReadRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  arcPercent: {
    ...Typography.caption,
    color: Colors.amber,
    fontSize: 13,
    fontWeight: '700',
  },
  quickStats: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  quickStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  quickStatValue: {
    ...Typography.h3,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  quickStatLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  quickStatDivider: {
    width: 1,
    backgroundColor: Colors.divider,
    marginVertical: 4,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surfaceLight,
  },
  filterTabActive: {
    backgroundColor: Colors.amberMuted,
  },
  filterTabText: {
    ...Typography.caption,
    color: Colors.textTertiary,
  },
  filterTabTextActive: {
    color: Colors.amber,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 100,
  },
  row: {
    paddingHorizontal: Spacing.lg,
    justifyContent: 'space-between',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.amber,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: Colors.amber,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabIcon: {
    fontSize: 28,
    color: Colors.background,
    fontWeight: '300',
    marginTop: -2,
  },
});

export default HomeScreen;
