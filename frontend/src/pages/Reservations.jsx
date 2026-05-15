import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, CheckCircle, X } from 'lucide-react';

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ memberId: '', bookId: '' });
  const [message, setMessage] = useState('');

  const refresh = async () => {
    const [resRes, booksRes, membersRes] = await Promise.all([
      axios.get('/api/reservations'),
      axios.get('/api/books'),
      axios.get('/api/members'),
    ]);
    setReservations(resRes.data);
    setBooks(booksRes.data);
    setMembers(membersRes.data);
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refresh(); }, []);

  const handleCreate = async () => {
    try {
      await axios.post('/api/reservations', form);
      setMessage('Reservation created');
      setShowForm(false);
      setForm({ memberId: '', bookId: '' });
      refresh();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Error');
    }
  };

  const handleFulfill = async (id) => {
    try {
      await axios.put(`/api/reservations/${id}/fulfill`);
      setMessage('Reservation fulfilled');
      refresh();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Error');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Reservations</h2>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
          <Plus className="h-4 w-4" /> New Reservation
        </button>
      </div>

      {message && (
        <div className="mb-4 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg flex justify-between items-center">
          <span>{message}</span>
          <button onClick={() => setMessage('')}><X className="h-4 w-4" /></button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">New Reservation</h3>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <select value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none">
                <option value="">Select Member</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}
              </select>
              <select value={form.bookId} onChange={(e) => setForm({ ...form, bookId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none">
                <option value="">Select Book</option>
                {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
              </select>
              <button onClick={handleCreate} className="w-full py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800">
                Create Reservation
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Member</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Book</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Date</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Status</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {reservations.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">{r.member?.fullName}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{r.book?.title}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    r.status === 'fulfilled' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  {r.status === 'pending' && (
                    <button onClick={() => handleFulfill(r.id)} className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100">
                      <CheckCircle className="h-3 w-3" /> Fulfill
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {reservations.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No reservations</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
