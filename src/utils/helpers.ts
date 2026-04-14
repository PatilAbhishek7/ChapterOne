export interface Book {
  id: string;
  title: string;
  authors: string[];
  description: string;
  coverUrl: string;
  isbn: string;
  pageCount: number;
  pagesRead: number;
  publisher: string;
  publishedDate: string;
  categories: string[];
  status: 'reading' | 'finished' | 'want-to-read';
  addedAt: string;
  finishedAt: string | null;
  dominantColor: string | null;
  rating: number;
}

export interface ReadingStats {
  totalBooks: number;
  booksFinished: number;
  totalPagesRead: number;
  currentStreak: number;
  longestStreak: number;
  weeklyPages: number[];
  lastReadDate: string | null;
  readingDays: string[];
}

export const createEmptyBook = (): Book => ({
  id: '',
  title: '',
  authors: [],
  description: '',
  coverUrl: '',
  isbn: '',
  pageCount: 0,
  pagesRead: 0,
  publisher: '',
  publishedDate: '',
  categories: [],
  status: 'want-to-read',
  addedAt: new Date().toISOString(),
  finishedAt: null,
  dominantColor: null,
  rating: 0,
});

export const getProgressPercent = (book: Book): number => {
  if (book.pageCount === 0) return 0;
  return Math.min(Math.round((book.pagesRead / book.pageCount) * 100), 100);
};

export const formatAuthors = (authors: string[]): string => {
  if (!authors || authors.length === 0) return 'Unknown Author';
  if (authors.length === 1) return authors[0];
  if (authors.length === 2) return authors.join(' & ');
  return `${authors[0]} et al.`;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };
  return date.toLocaleDateString('en-US', options);
};

export const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

export const getDaysBetween = (date1: string, date2: string): number => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

export const isToday = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export const isYesterday = (dateString: string): boolean => {
  const date = new Date(dateString);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  );
};
