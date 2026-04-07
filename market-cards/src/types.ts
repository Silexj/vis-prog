export interface Book {
  id: number;
  title: string;
  isbn: string;
  authors: string[];
}

export interface GoogleBooksResponse {
  items?: {
    id: string;
    volumeInfo: {
      imageLinks?: {
        thumbnail?: string;
      };
    };
  }[];
}