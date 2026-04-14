import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Keyboard,
  StatusBar,
} from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { searchBooks, GoogleBookResult } from '../api/googleBooks';
import { Book, generateId, formatAuthors } from '../utils/helpers';
import { addBook } from '../storage/bookStorage';

const SearchScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GoogleBookResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    Keyboard.dismiss();
    setLoading(true);
    setSearched(true);
    try {
      const data = await searchBooks(query.trim());
      setResults(data);
    } catch (error) {
      Alert.alert('Search Error', 'Failed to search books. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleAddBook = useCallback(
    async (result: GoogleBookResult) => {
      setAddingId(result.id);
      try {
        const book: Book = {
          id: generateId(),
          title: result.title,
          authors: result.authors,
          description: result.description,
          coverUrl: result.coverUrl,
          isbn: result.isbn,
          pageCount: result.pageCount || 300,
          pagesRead: 0,
          publisher: result.publisher,
          publishedDate: result.publishedDate,
          categories: result.categories,
          status: 'want-to-read',
          addedAt: new Date().toISOString(),
          finishedAt: null,
          dominantColor: null,
          rating: 0,
        };
        await addBook(book);
        Alert.alert('Added! 📚', `"${book.title}" has been added to your library.`);
      } catch (error: any) {
        Alert.alert('Oops', error.message || 'Failed to add book.');
      } finally {
        setAddingId(null);
      }
    },
    [],
  );

  const renderResult = ({
    item,
    index,
  }: {
    item: GoogleBookResult;
    index: number;
  }) => (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(300)}>
      <TouchableOpacity
        style={styles.resultCard}
        activeOpacity={0.7}
        onPress={() => {
          const book: Book = {
            id: generateId(),
            title: item.title,
            authors: item.authors,
            description: item.description,
            coverUrl: item.coverUrl,
            isbn: item.isbn,
            pageCount: item.pageCount || 300,
            pagesRead: 0,
            publisher: item.publisher,
            publishedDate: item.publishedDate,
            categories: item.categories,
            status: 'want-to-read',
            addedAt: new Date().toISOString(),
            finishedAt: null,
            dominantColor: null,
            rating: 0,
          };
          navigation.navigate('BookDetail', { book, isPreview: true });
        }}>
        {/* Cover Thumbnail */}
        <View style={styles.coverContainer}>
          {item.coverUrl ? (
            <Image
              source={{ uri: item.coverUrl }}
              style={styles.cover}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.coverPlaceholder}>
              <Text style={styles.coverPlaceholderText}>📖</Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.resultTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.resultAuthor} numberOfLines={1}>
            {formatAuthors(item.authors)}
          </Text>
          {item.pageCount > 0 && (
            <Text style={styles.resultMeta}>
              {item.pageCount} pages
              {item.publishedDate ? ` · ${item.publishedDate.substring(0, 4)}` : ''}
            </Text>
          )}
          {item.categories.length > 0 && (
            <View style={styles.categoryRow}>
              {item.categories.slice(0, 2).map((cat, i) => (
                <View key={i} style={styles.categoryBadge}>
                  <Text style={styles.categoryText} numberOfLines={1}>
                    {cat}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Add Button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => handleAddBook(item)}
          disabled={addingId === item.id}>
          {addingId === item.id ? (
            <ActivityIndicator size="small" color={Colors.amber} />
          ) : (
            <Text style={styles.addButtonText}>+</Text>
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search Books</Text>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => navigation.navigate('Scanner')}>
          <Text style={styles.scanIcon}>📷</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Search Input */}
      <Animated.View
        entering={FadeInDown.delay(100).duration(400)}
        style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            ref={inputRef}
            style={styles.searchInput}
            placeholder="Search by title, author, or ISBN..."
            placeholderTextColor={Colors.textMuted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            autoFocus
            selectionColor={Colors.amber}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setQuery('');
                setResults([]);
                setSearched(false);
              }}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Results */}
      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={Colors.amber} />
          <Text style={styles.loadingText}>Searching books...</Text>
        </View>
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          renderItem={renderResult}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.resultsList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      ) : searched ? (
        <View style={styles.centerContent}>
          <Text style={styles.emptyEmoji}>📭</Text>
          <Text style={styles.emptyTitle}>No results found</Text>
          <Text style={styles.emptySubtitle}>
            Try a different search term
          </Text>
        </View>
      ) : (
        <View style={styles.centerContent}>
          <Text style={styles.emptyEmoji}>🔎</Text>
          <Text style={styles.emptyTitle}>Find your next read</Text>
          <Text style={styles.emptySubtitle}>
            Search millions of books from Google Books
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  backIcon: {
    fontSize: 20,
    color: Colors.textPrimary,
  },
  headerTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    flex: 1,
  },
  scanButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.amberMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanIcon: {
    fontSize: 18,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    height: 48,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    paddingVertical: 0,
    height: 48,
  },
  clearIcon: {
    fontSize: 14,
    color: Colors.textTertiary,
    padding: Spacing.xs,
  },
  searchButton: {
    backgroundColor: Colors.amber,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
  },
  searchButtonText: {
    ...Typography.button,
    color: Colors.background,
  },
  resultsList: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 24,
  },
  resultCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  coverContainer: {
    width: 64,
    height: 96,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    marginRight: Spacing.md,
  },
  cover: {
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
  coverPlaceholderText: {
    fontSize: 24,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  resultTitle: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontSize: 14,
    marginBottom: 2,
  },
  resultAuthor: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  resultMeta: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginBottom: 6,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 4,
  },
  categoryBadge: {
    backgroundColor: Colors.amberSubtle,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  categoryText: {
    ...Typography.caption,
    fontSize: 10,
    color: Colors.amber,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.amberMuted,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginLeft: Spacing.sm,
  },
  addButtonText: {
    fontSize: 22,
    color: Colors.amber,
    fontWeight: '400',
    marginTop: -1,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxxl,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textTertiary,
    marginTop: Spacing.lg,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
});

export default SearchScreen;
