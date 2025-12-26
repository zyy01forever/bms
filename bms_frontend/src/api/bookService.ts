import apiClient from './axios';

export interface Book {
  id?: number;
  title: string;
  author: string;
  publisher: string;
  publication_date: string;
  isbn: string;
  price: number;
  created_at?: string;
  updated_at?: string;
}

export const bookService = {
  getBooks: async (): Promise<Book[]> => {
    const response = await apiClient.get('/books/');
    return response.data;
  },

  getBook: async (id: number): Promise<Book> => {
    const response = await apiClient.get(`/books/${id}/`);
    return response.data;
  },

  createBook: async (book: Book): Promise<Book> => {
    const response = await apiClient.post('/books/', book);
    return response.data;
  },

  updateBook: async (id: number, book: Book): Promise<Book> => {
    const response = await apiClient.put(`/books/${id}/`, book);
    return response.data;
  },

  deleteBook: async (id: number): Promise<void> => {
    await apiClient.delete(`/books/${id}/`);
  },

  searchBooks: async (query: string): Promise<Book[]> => {
    const response = await apiClient.get('/books/', {
      params: { search: query }
    });
    return response.data;
  }
};