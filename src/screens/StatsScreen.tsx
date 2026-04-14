import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import StatCard from '../components/StatCard';
import WeeklyChart from '../components/WeeklyChart';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { getAllBooks, getStats } from '../storage/bookStorage';
import type { Book, ReadingStats } from '../utils/helpers';

const StatsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [stats, setStats] = useState<ReadingStats>({
    totalBooks: 0,
    booksFinished: 0,
    totalPagesRead: 0,
    currentStreak: 0,
    longestStreak: 0,
    weeklyPages: [0, 0, 0, 0, 0, 0, 0],
    lastReadDate: null,
    readingDays: [],
  });
  const [books, setBooks] = useState<Book[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const allBooks = await getAllBooks();
      const currentStats = await getStats();
      setBooks(allBooks);
      setStats(currentStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const readingBooks = books.filter((b) => b.status === 'reading');
  const finishedBooks = books.filter((b) => b.status === 'finished');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.amber}
            colors={[Colors.amber]}
            progressBackgroundColor={Colors.surface}
          />
        }>
        {/* Header */}
        <Animated.View entering={FadeIn.duration(500)} style={styles.header}>
          <Text style={styles.title}>Reading Stats</Text>
          <Text style={styles.subtitle}>Track your reading journey</Text>
        </Animated.View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatCard
              label="Total Books"
              value={books.length}
              emoji="📚"
              delay={100}
              accentColor={Colors.amber}
            />
            <View style={{ width: Spacing.md }} />
            <StatCard
              label="Finished"
              value={finishedBooks.length}
              emoji="✅"
              delay={150}
              accentColor={Colors.success}
            />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              label="Pages Read"
              value={stats.totalPagesRead}
              emoji="📄"
              delay={200}
              accentColor={Colors.info}
            />
            <View style={{ width: Spacing.md }} />
            <StatCard
              label="Day Streak"
              value={stats.currentStreak}
              emoji="🔥"
              delay={250}
              accentColor={Colors.warning}
            />
          </View>
        </View>

        {/* Streak Banner */}
        {stats.currentStreak > 0 && (
          <Animated.View
            entering={FadeInDown.delay(300).duration(500)}
            style={styles.streakBanner}>
            <View style={styles.streakLeft}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <View>
                <Text style={styles.streakTitle}>
                  {stats.currentStreak} Day Streak!
                </Text>
                <Text style={styles.streakSubtitle}>
                  {stats.longestStreak > stats.currentStreak
                    ? `Best: ${stats.longestStreak} days`
                    : "That's your best streak!"}
                </Text>
              </View>
            </View>
          </Animated.View>
        )}

        {/* Weekly Chart */}
        <View style={styles.chartSection}>
          <WeeklyChart data={stats.weeklyPages} />
        </View>

        {/* Currently Reading List */}
        {readingBooks.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(400).duration(500)}
            style={styles.readingSection}>
            <Text style={styles.sectionTitle}>Currently Reading</Text>
            {readingBooks.map((book) => {
              const progress =
                book.pageCount > 0
                  ? Math.round((book.pagesRead / book.pageCount) * 100)
                  : 0;
              return (
                <TouchableOpacity
                  key={book.id}
                  style={styles.readingItem}
                  activeOpacity={0.7}
                  onPress={() =>
                    navigation.navigate('Home', {
                      screen: 'BookDetail',
                      params: { book },
                    })
                  }>
                  <View style={styles.readingItemInfo}>
                    <Text style={styles.readingItemTitle} numberOfLines={1}>
                      {book.title}
                    </Text>
                    <View style={styles.readingItemProgress}>
                      <View style={styles.miniProgressTrack}>
                        <View
                          style={[
                            styles.miniProgressFill,
                            { width: `${progress}%` },
                          ]}
                        />
                      </View>
                      <Text style={styles.readingItemPercent}>
                        {progress}%
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </Animated.View>
        )}

        {/* Finished Books Summary */}
        {finishedBooks.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(500).duration(500)}
            style={styles.finishedSection}>
            <Text style={styles.sectionTitle}>
              Completed ({finishedBooks.length})
            </Text>
            {finishedBooks.slice(0, 5).map((book) => (
              <View key={book.id} style={styles.finishedItem}>
                <Text style={styles.finishedCheck}>✓</Text>
                <Text style={styles.finishedItemTitle} numberOfLines={1}>
                  {book.title}
                </Text>
              </View>
            ))}
            {finishedBooks.length > 5 && (
              <Text style={styles.moreText}>
                +{finishedBooks.length - 5} more books
              </Text>
            )}
          </Animated.View>
        )}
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
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xl,
  },
  title: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  statsGrid: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: 'row',
  },
  streakBanner: {
    marginHorizontal: Spacing.lg,
    backgroundColor: 'rgba(255, 183, 77, 0.12)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 183, 77, 0.2)',
  },
  streakLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  streakEmoji: {
    fontSize: 32,
  },
  streakTitle: {
    ...Typography.subtitle,
    color: Colors.warning,
  },
  streakSubtitle: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  chartSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  readingSection: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  readingItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  readingItemInfo: {
    gap: Spacing.sm,
  },
  readingItemTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  readingItemProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  miniProgressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.progressTrack,
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: 4,
    backgroundColor: Colors.amber,
    borderRadius: 2,
  },
  readingItemPercent: {
    ...Typography.caption,
    color: Colors.amber,
    fontWeight: '600',
    width: 36,
    textAlign: 'right',
  },
  finishedSection: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  finishedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
  },
  finishedCheck: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: '700',
  },
  finishedItemTitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    flex: 1,
  },
  moreText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
});

export default StatsScreen;
