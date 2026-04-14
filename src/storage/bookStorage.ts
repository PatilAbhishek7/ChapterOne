import AsyncStorage from '@react-native-async-storage/async-storage';
import { Book, ReadingStats } from '../utils/helpers';

const BOOKS_KEY = '@chapterone_books';
const STATS_KEY = '@chapterone_stats';

const defaultStats: ReadingStats = {
  totalBooks: 0,
  booksFinished: 0,
  totalPagesRead: 0,
  currentStreak: 0,
  longestStreak: 0,
  weeklyPages: [0, 0, 0, 0, 0, 0, 0],
  lastReadDate: null,
  readingDays: [],
};

// ======================== BOOKS ========================

export const getAllBooks = async (): Promise<Book[]> => {
  try {
    const data = await AsyncStorage.getItem(BOOKS_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading books:', error);
    return [];
  }
};

export const saveAllBooks = async (books: Book[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(BOOKS_KEY, JSON.stringify(books));
  } catch (error) {
    console.error('Error saving books:', error);
  }
};

export const addBook = async (book: Book): Promise<void> => {
  const books = await getAllBooks();
  // Check for duplicate ISBN
  const exists = books.find(
    (b) => b.isbn && b.isbn === book.isbn && b.isbn !== '',
  );
  if (exists) {
    throw new Error('This book is already in your library');
  }
  books.unshift(book);
  await saveAllBooks(books);
  // Update stats
  const stats = await getStats();
  stats.totalBooks = books.length;
  await saveStats(stats);
};

export const updateBook = async (updatedBook: Book): Promise<void> => {
  const books = await getAllBooks();
  const index = books.findIndex((b) => b.id === updatedBook.id);
  if (index >= 0) {
    books[index] = updatedBook;
    await saveAllBooks(books);
  }
};

export const deleteBook = async (bookId: string): Promise<void> => {
  let books = await getAllBooks();
  books = books.filter((b) => b.id !== bookId);
  await saveAllBooks(books);
  const stats = await getStats();
  stats.totalBooks = books.length;
  stats.booksFinished = books.filter((b) => b.status === 'finished').length;
  await saveStats(stats);
};

export const getBookById = async (bookId: string): Promise<Book | null> => {
  const books = await getAllBooks();
  return books.find((b) => b.id === bookId) || null;
};

// ======================== STATS ========================

export const getStats = async (): Promise<ReadingStats> => {
  try {
    const data = await AsyncStorage.getItem(STATS_KEY);
    if (!data) return { ...defaultStats };
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading stats:', error);
    return { ...defaultStats };
  }
};

export const saveStats = async (stats: ReadingStats): Promise<void> => {
  try {
    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (error) {
    console.error('Error saving stats:', error);
  }
};

export const updateReadingProgress = async (
  bookId: string,
  newPagesRead: number,
): Promise<Book | null> => {
  const books = await getAllBooks();
  const index = books.findIndex((b) => b.id === bookId);
  if (index < 0) return null;

  const book = books[index];
  const prevPages = book.pagesRead;
  const pagesAdded = newPagesRead - prevPages;

  book.pagesRead = Math.min(newPagesRead, book.pageCount);

  // Check if finished
  if (book.pagesRead >= book.pageCount && book.status !== 'finished') {
    book.status = 'finished';
    book.finishedAt = new Date().toISOString();
  } else if (book.pagesRead > 0 && book.status === 'want-to-read') {
    book.status = 'reading';
  }

  books[index] = book;
  await saveAllBooks(books);

  // Update stats
  if (pagesAdded > 0) {
    const stats = await getStats();
    stats.totalPagesRead += pagesAdded;
    stats.booksFinished = books.filter((b) => b.status === 'finished').length;

    // Update weekly pages (day of week index)
    const dayIndex = new Date().getDay();
    stats.weeklyPages[dayIndex] += pagesAdded;

    // Update streak
    const today = new Date().toISOString().split('T')[0];
    if (stats.lastReadDate !== today) {
      if (stats.readingDays.length === 0) {
        stats.currentStreak = 1;
      } else {
        const lastDate = new Date(stats.lastReadDate || '');
        const todayDate = new Date(today);
        const diffDays = Math.floor(
          (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
        );
        if (diffDays === 1) {
          stats.currentStreak += 1;
        } else if (diffDays > 1) {
          stats.currentStreak = 1;
        }
      }
      stats.lastReadDate = today;
      if (!stats.readingDays.includes(today)) {
        stats.readingDays.push(today);
      }
    }

    stats.longestStreak = Math.max(stats.longestStreak, stats.currentStreak);
    await saveStats(stats);
  }

  return book;
};

export const resetWeeklyPages = async (): Promise<void> => {
  const stats = await getStats();
  stats.weeklyPages = [0, 0, 0, 0, 0, 0, 0];
  await saveStats(stats);
};

export const clearAllData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([BOOKS_KEY, STATS_KEY]);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};
