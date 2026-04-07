import { useEffect, useState } from 'react';
import './App.css';

interface Book {
  id: number;
  title: string;
  isbn: string;
  authors: string[];
}

function BookCard({ card }: { card: Book }) {
  const [image, setImage] = useState<string>('');

  useEffect(() => {
    const processImageSource = async () => {
      const directUrl = `https://books.google.com/books/content?vid=isbn:${card.isbn}&printsec=frontcover&img=1&zoom=1`;
      
      try {
        const response = await fetch(directUrl);
        
        if (!response.ok) throw new Error('CORS or Network error');

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        setImage(blobUrl);

      } catch (e) {
        setImage(directUrl);
      }
    };

    processImageSource();
  }, [card.isbn]);

  return (
    <div className="Card">
      <div className="img-container">
         {image ? <img src={image} alt={card.title} /> : <div className="loader">...</div>}
      </div>
      <h2 className="title">{card.title}</h2>
      <p className="authors">{card.authors?.join(', ')}</p>
    </div>
  );
}

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    fetch('https://fakeapi.extendsclass.com/books')
      .then(res => res.json())
      .then((data: Book[]) => setBooks(data.slice(0, 16)))
      .catch(err => console.log(err));
  }, []);

  return (
    <div className="App">
      <div className="container">
        <h1>Books</h1>
        <div className="book-grid">
          {books.map((item) => (
            <BookCard key={item.id} card={item} />
          ))}
        </div>
      </div>
    </div>
  );
}