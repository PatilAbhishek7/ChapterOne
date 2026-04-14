const GOOGLE_BOOKS_API = 'https://www.googleapis.com/books/v1/volumes';

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

export interface GoogleBookResult {
  id: string;
  title: string;
  authors: string[];
  description: string;
  coverUrl: string;
  isbn: string;
  pageCount: number;
  publisher: string;
  publishedDate: string;
  categories: string[];
}

const extractISBN = (identifiers: any[]): string => {
  if (!identifiers) return '';
  const isbn13 = identifiers.find((id: any) => id.type === 'ISBN_13');
  if (isbn13) return isbn13.identifier;
  const isbn10 = identifiers.find((id: any) => id.type === 'ISBN_10');
  if (isbn10) return isbn10.identifier;
  return '';
};

const mapVolumeToBook = (item: any): GoogleBookResult => {
  const info = item.volumeInfo || {};
  const imageLinks = info.imageLinks || {};
  let coverUrl =
    imageLinks.thumbnail ||
    imageLinks.smallThumbnail ||
    '';

  // Use https and higher quality
  if (coverUrl) {
    coverUrl = coverUrl.replace('http://', 'https://');
    coverUrl = coverUrl.replace('zoom=1', 'zoom=2');
  }

  return {
    id: item.id,
    title: info.title || 'Unknown Title',
    authors: info.authors || [],
    description: info.description || '',
    coverUrl,
    isbn: extractISBN(info.industryIdentifiers),
    pageCount: info.pageCount || 0,
    publisher: info.publisher || '',
    publishedDate: info.publishedDate || '',
    categories: info.categories || [],
  };
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Fetch with retry and exponential backoff for 429 (rate limit) errors.
 */
const fetchWithRetry = async (url: string): Promise<Response> => {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const response = await fetch(url);

    if (response.status === 429 && attempt < MAX_RETRIES - 1) {
      const waitTime = BASE_DELAY_MS * Math.pow(2, attempt);
      console.warn(
        `Google Books API rate limited (429). Retrying in ${waitTime}ms (attempt ${attempt + 1}/${MAX_RETRIES})`,
      );
      await delay(waitTime);
      continue;
    }

    return response;
  }

  // Should not reach here, but just in case
  return fetch(url);
};

export const searchBooks = async (
  query: string,
  maxResults: number = 20,
): Promise<GoogleBookResult[]> => {
  try {
    const encodedQuery = encodeURIComponent(query);
    const url = `${GOOGLE_BOOKS_API}?q=${encodedQuery}&maxResults=${maxResults}&orderBy=relevance&printType=books`;

    const response = await fetchWithRetry(url);
    if (!response.ok) {
      if (response.status === 429) {
        console.warn('Google Books rate limit exceeded after retries');
        return [];
      }
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.items || data.items.length === 0) {
      return [];
    }

    return data.items.map(mapVolumeToBook);
  } catch (error) {
    console.error('Google Books API error:', error);
    throw error;
  }
};

export const searchByISBN = async (
  isbn: string,
): Promise<GoogleBookResult | null> => {
  try {
    const url = `${GOOGLE_BOOKS_API}?q=isbn:${isbn}&maxResults=1`;
    const response = await fetchWithRetry(url);
    if (!response.ok) {
      if (response.status === 429) {
        // Return null so the caller falls back to Open Library
        console.warn('Google Books rate limit exceeded for ISBN lookup, falling back');
        return null;
      }
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.items || data.items.length === 0) {
      return null;
    }

    return mapVolumeToBook(data.items[0]);
  } catch (error) {
    console.error('Google Books ISBN search error:', error);
    // Return null instead of throwing so Open Library fallback works
    return null;
  }
};
