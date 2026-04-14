import { useState, useEffect, useCallback } from 'react';
import { Book, ReadingStats } from '../utils/helpers';
import {
  getAllBooks,
  addBook,
  updateBook,
  deleteBook,
  getStats,
  updateReadingProgress,
} from '../storage/bookStorage';

export const useBooks = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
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

  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      const allBooks = await getAllBooks();
      setBooks(allBooks);
      const currentStats = await getStats();
      setStats(currentStats);
    } catch (error) {
      console.error('Error loading books:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const handleAddBook = useCallback(
    async (book: Book) => {
      await addBook(book);
      await loadBooks();
    },
    [loadBooks],
  );

  const handleUpdateBook = useCallback(
    async (book: Book) => {
      await updateBook(book);
      await loadBooks();
    },
    [loadBooks],
  );

  const handleDeleteBook = useCallback(
    async (bookId: string) => {
      await deleteBook(bookId);
      await loadBooks();
    },
    [loadBooks],
  );

  const handleUpdateProgress = useCallback(
    async (bookId: string, pagesRead: number) => {
      await updateReadingProgress(bookId, pagesRead);
      await loadBooks();
    },
    [loadBooks],
  );

  const readingBooks = books.filter((b) => b.status === 'reading');
  const finishedBooks = books.filter((b) => b.status === 'finished');
  const wantToReadBooks = books.filter((b) => b.status === 'want-to-read');

  return {
    books,
    readingBooks,
    finishedBooks,
    wantToReadBooks,
    stats,
    loading,
    addBook: handleAddBook,
    updateBook: handleUpdateBook,
    deleteBook: handleDeleteBook,
    updateProgress: handleUpdateProgress,
    refreshBooks: loadBooks,
  };
};
