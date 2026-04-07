import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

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

interface BookForm {
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  numPages: string;
  price: string;
}

const emptyForm: BookForm = {
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  classification: '',
  numPages: '',
  price: '',
};

const API = `${import.meta.env.VITE_API_URL ?? ''}/api/book`;

function bookToForm(b: Book): BookForm {
  return {
    title: b.title,
    author: b.author,
    publisher: b.publisher,
    isbn: b.isbn,
    classification: b.classification,
    numPages: String(b.numPages),
    price: String(b.price),
  };
}

function AdminBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<BookForm>(emptyForm);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState<BookForm>(emptyForm);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'danger'>('success');

  const showToast = (msg: string, type: 'success' | 'danger' = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 3000);
  };

  const fetchBooks = () => {
    fetch(`${API}?pageSize=500&pageNum=1&sortBy=title`)
      .then((r) => r.json())
      .then((data) => setBooks(data.books));
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleDelete = (book: Book) => {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    fetch(`${API}/${book.bookId}`, { method: 'DELETE' }).then((r) => {
      if (r.ok) {
        setBooks((prev) => prev.filter((b) => b.bookId !== book.bookId));
        showToast(`"${book.title}" deleted.`, 'danger');
      } else {
        showToast('Delete failed.', 'danger');
      }
    });
  };

  const startEdit = (book: Book) => {
    setEditingId(book.bookId);
    setEditForm(bookToForm(book));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(emptyForm);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEditSave = (bookId: number) => {
    fetch(`${API}/${bookId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editForm.title,
        author: editForm.author,
        publisher: editForm.publisher,
        isbn: editForm.isbn,
        classification: editForm.classification,
        numPages: Number(editForm.numPages),
        price: Number(editForm.price),
      }),
    })
      .then((r) => r.json())
      .then((updated: Book) => {
        setBooks((prev) => prev.map((b) => (b.bookId === bookId ? updated : b)));
        setEditingId(null);
        showToast(`"${updated.title}" updated.`);
      })
      .catch(() => showToast('Update failed.', 'danger'));
  };

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: addForm.title,
        author: addForm.author,
        publisher: addForm.publisher,
        isbn: addForm.isbn,
        classification: addForm.classification,
        numPages: Number(addForm.numPages),
        price: Number(addForm.price),
      }),
    })
      .then((r) => r.json())
      .then((newBook: Book) => {
        setBooks((prev) => [...prev, newBook].sort((a, b) => a.title.localeCompare(b.title)));
        setAddForm(emptyForm);
        setShowAddForm(false);
        showToast(`"${newBook.title}" added.`);
      })
      .catch(() => showToast('Add failed.', 'danger'));
  };

  return (
    <div className="container py-4">
      {/* Toast */}
      <div className="toast-container position-fixed top-0 end-0 p-3" aria-live="polite">
        <div
          className={`toast align-items-center text-bg-${toastType} border-0 ${toastVisible ? 'show' : ''}`}
          role="alert"
          style={{ display: toastVisible ? 'block' : 'none' }}
        >
          <div className="d-flex">
            <div className="toast-body">{toastMsg}</div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              onClick={() => setToastVisible(false)}
            />
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="row align-items-center mb-4">
        <div className="col">
          <h1 className="mb-0">Admin – Manage Books</h1>
        </div>
        <div className="col-auto d-flex gap-2">
          <button
            className="btn btn-primary"
            onClick={() => {
              setShowAddForm((v) => !v);
              setAddForm(emptyForm);
            }}
          >
            {showAddForm ? 'Cancel' : '+ Add New Book'}
          </button>
          <Link to="/" className="btn btn-outline-secondary">
            ← Back to Store
          </Link>
        </div>
      </div>

      {/* Add New Book Form */}
      {showAddForm && (
        <div className="card mb-4">
          <div className="card-header fw-semibold">New Book</div>
          <div className="card-body">
            <form onSubmit={handleAddSubmit}>
              <div className="row g-2">
                {(['title', 'author', 'publisher', 'isbn', 'classification'] as const).map((field) => (
                  <div className="col-12 col-md-4" key={field}>
                    <label className="form-label text-capitalize">{field}</label>
                    <input
                      className="form-control"
                      name={field}
                      value={addForm[field]}
                      onChange={handleAddChange}
                      required
                    />
                  </div>
                ))}
                <div className="col-6 col-md-2">
                  <label className="form-label">Num Pages</label>
                  <input
                    className="form-control"
                    name="numPages"
                    type="number"
                    min="1"
                    value={addForm.numPages}
                    onChange={handleAddChange}
                    required
                  />
                </div>
                <div className="col-6 col-md-2">
                  <label className="form-label">Price ($)</label>
                  <input
                    className="form-control"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={addForm.price}
                    onChange={handleAddChange}
                    required
                  />
                </div>
              </div>
              <div className="mt-3">
                <button type="submit" className="btn btn-success me-2">
                  Save Book
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Books Table */}
      <div className="table-responsive">
        <table className="table table-striped table-bordered align-middle">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Author</th>
              <th>Publisher</th>
              <th>ISBN</th>
              <th>Classification</th>
              <th>Pages</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) =>
              editingId === book.bookId ? (
                <tr key={book.bookId} className="table-warning">
                  <td>{book.bookId}</td>
                  {(['title', 'author', 'publisher', 'isbn', 'classification'] as const).map(
                    (field) => (
                      <td key={field}>
                        <input
                          className="form-control form-control-sm"
                          name={field}
                          value={editForm[field]}
                          onChange={handleEditChange}
                        />
                      </td>
                    )
                  )}
                  <td>
                    <input
                      className="form-control form-control-sm"
                      name="numPages"
                      type="number"
                      value={editForm.numPages}
                      onChange={handleEditChange}
                      style={{ width: '80px' }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control form-control-sm"
                      name="price"
                      type="number"
                      step="0.01"
                      value={editForm.price}
                      onChange={handleEditChange}
                      style={{ width: '90px' }}
                    />
                  </td>
                  <td className="text-nowrap">
                    <button
                      className="btn btn-sm btn-success me-1"
                      onClick={() => handleEditSave(book.bookId)}
                    >
                      Save
                    </button>
                    <button className="btn btn-sm btn-outline-secondary" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </td>
                </tr>
              ) : (
                <tr key={book.bookId}>
                  <td>{book.bookId}</td>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.publisher}</td>
                  <td>{book.isbn}</td>
                  <td>{book.classification}</td>
                  <td>{book.numPages}</td>
                  <td>${book.price.toFixed(2)}</td>
                  <td className="text-nowrap">
                    <button
                      className="btn btn-sm btn-warning me-1"
                      onClick={() => startEdit(book)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(book)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>

      <p className="text-muted small">{books.length} book(s) total</p>
    </div>
  );
}

export default AdminBooks;
