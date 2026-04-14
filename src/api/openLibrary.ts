const OPEN_LIBRARY_API = 'https://openlibrary.org';
const OPEN_LIBRARY_COVERS = 'https://covers.openlibrary.org';

export interface OpenLibraryBook {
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

export const lookupByISBN = async (
  isbn: string,
): Promise<OpenLibraryBook | null> => {
  try {
    const url = `${OPEN_LIBRARY_API}/isbn/${isbn}.json`;
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    // Get authors
    let authors: string[] = [];
    if (data.authors && data.authors.length > 0) {
      const authorPromises = data.authors.map(async (a: any) => {
        try {
          const authorUrl = `${OPEN_LIBRARY_API}${a.key}.json`;
          const authorResp = await fetch(authorUrl);
          if (authorResp.ok) {
            const authorData = await authorResp.json();
            return authorData.name || 'Unknown';
          }
          return 'Unknown';
        } catch {
          return 'Unknown';
        }
      });
      authors = await Promise.all(authorPromises);
    }

    // Get description
    let description = '';
    if (typeof data.description === 'string') {
      description = data.description;
    } else if (data.description?.value) {
      description = data.description.value;
    }

    // Build cover URL
    const coverUrl = `${OPEN_LIBRARY_COVERS}/b/isbn/${isbn}-L.jpg`;

    // Get publishers
    const publisher =
      data.publishers && data.publishers.length > 0
        ? data.publishers[0]
        : '';

    // Get subjects/categories
    const categories: string[] = data.subjects
      ? data.subjects.slice(0, 3)
      : [];

    return {
      title: data.title || 'Unknown Title',
      authors,
      description,
      coverUrl,
      isbn,
      pageCount: data.number_of_pages || 0,
      publisher,
      publishedDate: data.publish_date || '',
      categories,
    };
  } catch (error) {
    console.error('Open Library API error:', error);
    throw error;
  }
};

export const searchOpenLibrary = async (
  query: string,
): Promise<OpenLibraryBook[]> => {
  try {
    const encodedQuery = encodeURIComponent(query);
    const url = `${OPEN_LIBRARY_API}/search.json?q=${encodedQuery}&limit=10`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.docs || data.docs.length === 0) {
      return [];
    }

    return data.docs.map((doc: any) => {
      const isbn =
        doc.isbn && doc.isbn.length > 0
          ? doc.isbn[0]
          : '';
      const coverId = doc.cover_i;
      const coverUrl = coverId
        ? `${OPEN_LIBRARY_COVERS}/b/id/${coverId}-L.jpg`
        : '';

      return {
        title: doc.title || 'Unknown Title',
        authors: doc.author_name || [],
        description: doc.first_sentence
          ? Array.isArray(doc.first_sentence)
            ? doc.first_sentence[0]
            : doc.first_sentence
          : '',
        coverUrl,
        isbn,
        pageCount: doc.number_of_pages_median || 0,
        publisher:
          doc.publisher && doc.publisher.length > 0
            ? doc.publisher[0]
            : '',
        publishedDate: doc.first_publish_year
          ? doc.first_publish_year.toString()
          : '',
        categories: doc.subject
          ? doc.subject.slice(0, 3)
          : [],
      };
    });
  } catch (error) {
    console.error('Open Library search error:', error);
    throw error;
  }
};
