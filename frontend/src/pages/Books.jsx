import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, Trash2, X } from 'lucide-react';

export default function Books() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', author: '', isbn: '', totalCopies: 1, availableCopies: 1 });

  const isStaff = user?.role === 'admin' || user?.role === 'librarian';

  useEffect(() => {
    const fn = async () => {
      const params = query ? { q: query } : {};
      const res = await axios.get('/api/books', { params });
      setBooks(res.data);
    };
    fn();
  }, [query]);

  const refresh = async () => {
    const params = query ? { q: query } : {};
    const res = await axios.get('/api/books', { params });
    setBooks(res.data);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        await axios.put(`/api/books/${editing.id}`, form);
      } else {
        await axios.post('/api/books', form);
      }
      setShowForm(false);
      setEditing(null);
      setForm({ title: '', author: '', isbn: '', totalCopies: 1, availableCopies: 1 });
      refresh();
    } catch (err) {
      addToast(err.response?.data?.error || 'Error saving book', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this book?')) return;
    await axios.delete(`/api/books/${id}`);
    refresh();
  };

  const startEdit = (book) => {
    setEditing(book);
    setForm({ title: book.title, author: book.author, isbn: book.isbn, totalCopies: book.totalCopies, availableCopies: book.availableCopies });
    setShowForm(true);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Book Catalog</h2>
        {isStaff && (
          <button onClick={() => { setEditing(null); setForm({ title: '', author: '', isbn: '', totalCopies: 1, availableCopies: 1 }); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
            <Plus className="h-4 w-4" /> Add Book
          </button>
        )}
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by title, author, or ISBN..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
        />
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{editing ? 'Edit Book' : 'Add Book'}</h3>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900" />
              <input placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900" />
              <input placeholder="ISBN" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900" />
              <input type="number" placeholder="Total Copies" value={form.totalCopies} onChange={(e) => { const total = Number(e.target.value); setForm({ ...form, totalCopies: total, availableCopies: Math.min(form.availableCopies, total) }); }} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900" />
              <input type="number" placeholder="Available Copies" value={form.availableCopies} onChange={(e) => setForm({ ...form, availableCopies: Math.min(Number(e.target.value), form.totalCopies) })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900" />
              <button onClick={handleSave} className="w-full py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800">
                {editing ? 'Update' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Title</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Author</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">ISBN</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Available</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Status</th>
              {isStaff && <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {books.map((book) => (
              <tr key={book.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{book.title}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{book.author}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{book.isbn}</td>
                <td className="px-6 py-4 text-sm text-center">{book.availableCopies} / {book.totalCopies}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    book.availableCopies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {book.availableCopies > 0 ? 'Available' : 'Borrowed'}
                  </span>
                </td>
                {isStaff && (
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => startEdit(book)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"><Edit2 className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(book.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
