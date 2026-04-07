// @ts-expect-error Bootstrap JS has no bundled TypeScript declarations in this project
import { Tooltip } from 'bootstrap';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CartSummary from './CartSummary';
import { useCart } from '../context/CartContext';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

interface Book {
  bookId: number;
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  numPages: number;
  price: number;
}

function BookList() {
  const { addToCart, setLastPage, lastPage } = useCart();

  const [books, setBooks] = useState<Book[]>([]);
  const [pageSize, setPageSize] = useState(5);
  const [pageNum, setPageNum] = useState<number>(
    () => lastPage?.pageNum ?? 1
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    () => lastPage?.category ?? ''
  );
  const [categories, setCategories] = useState<string[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [sortBy, setSortBy] = useState('title');

  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastVisible, setToastVisible] = useState(false);

  const bookTableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = bookTableRef.current;
    if (!root) return;

    const tooltipTriggerList = root.querySelectorAll<HTMLElement>(
      '[data-bs-toggle="tooltip"]'
    );
    const instances = [...tooltipTriggerList].map((el) => new Tooltip(el));

    return () => {
      for (const t of instances) {
        t.dispose();
      }
    };
  }, [books]);

  useEffect(() => {
    const categoriesUrl = `${API_BASE}/api/book/categories`;
    fetch(categoriesUrl)
      .then((res) => res.json())
      .then((data) => setCategories(data));
  }, []);

  useEffect(() => {
    const baseUrl = `${API_BASE}/api/book?pageSize=${pageSize}&pageNum=${pageNum}&sortBy=${sortBy}`;
    const url = selectedCategory
      ? `${baseUrl}&category=${encodeURIComponent(selectedCategory)}`
      : baseUrl;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setBooks(data.books);
        setTotalItems(data.totalCount);
      });
  }, [pageSize, pageNum, sortBy, selectedCategory]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalItems / pageSize)),
    [totalItems, pageSize]
  );

  const setSortAndResetPage = (sortField: 'title' | 'numPages') => {
    setSortBy(sortField);
    setPageNum(1);
  };

  const handleAddToCart = (book: Book) => {
    addToCart({ bookId: book.bookId, title: book.title, price: book.price });
    setLastPage(pageNum, selectedCategory);

    setToastMessage(`Added "${book.title}" to cart.`);
    setToastVisible(true);

    window.setTimeout(() => {
      setToastVisible(false);
    }, 2500);
  };

  return (
    <div className="container py-4">
      <div className="row align-items-end mb-3">
        <div className="col-12 col-md-6">
          <h1 className="mb-2 mb-md-0">Bookstore</h1>
        </div>
        <div className="col-12 col-md-6 d-flex justify-content-md-end align-items-center gap-3">
          <a
            href="https://github.com/ethanxela23/lastMission-EthanSmith"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-secondary btn-sm"
          >
            <i className="fab fa-github me-1"></i>View on GitHub
          </a>
          <Link to="/adminbooks" className="btn btn-outline-dark btn-sm">
            Admin
          </Link>
          <CartSummary />
        </div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-4">
          <label htmlFor="pageSizeSelect" className="form-label me-2 mb-0">
            Page size:
          </label>
          <select
            id="pageSizeSelect"
            className="form-select"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPageNum(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </div>

        <div className="col-12 col-md-4">
          <label htmlFor="categorySelect" className="form-label me-2 mb-0">
            Category:
          </label>
          <select
            id="categorySelect"
            className="form-select"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPageNum(1);
            }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        className="toast-container position-fixed top-0 end-0 p-3"
        aria-live="polite"
        aria-atomic="true"
      >
        <div
          className={`toast align-items-center text-bg-primary border-0 ${
            toastVisible ? 'show' : ''
          }`}
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          style={{ display: toastVisible ? 'block' : 'none' }}
        >
          <div className="d-flex">
            <div className="toast-body">{toastMessage}</div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              aria-label="Close"
              onClick={() => {
                setToastVisible(false);
              }}
            />
          </div>
        </div>
      </div>

      <div ref={bookTableRef} className="table-responsive">
        <table className="table table-striped table-bordered align-middle">
          <thead className="table-light">
            <tr>
              <th>Book ID</th>
              <th
                role="button"
                onClick={() => setSortAndResetPage('title')}
                title="Sort by title"
                className={sortBy === 'title' ? 'fw-bold' : ''}
              >
                Title {sortBy === 'title' ? '↑' : ''}
              </th>
              <th>Author</th>
              <th>Publisher</th>
              <th>ISBN</th>
              <th>Classification</th>
              <th
                role="button"
                onClick={() => setSortAndResetPage('numPages')}
                title="Sort by number of pages"
                className={sortBy === 'numPages' ? 'fw-bold' : ''}
              >
                Num Pages {sortBy === 'numPages' ? '↑' : ''}
              </th>
              <th>Price</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book.bookId}>
                <td>{book.bookId}</td>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.publisher}</td>
                <td>{book.isbn}</td>
                <td>{book.classification}</td>
                <td>{book.numPages}</td>
                <td>${book.price.toFixed(2)}</td>
                <td className="text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-success"
                    data-bs-toggle="tooltip"
                    data-bs-title="Add this book to your cart"
                    onClick={() => handleAddToCart(book)}
                  >
                    Add to Cart
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex flex-wrap gap-2 mt-3">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            className="btn btn-outline-primary"
            disabled={page === pageNum}
            onClick={() => setPageNum(page)}
          >
            {page}
          </button>
        ))}
      </div>
    </div>
  );
}

export default BookList;
