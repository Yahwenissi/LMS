import { useState, useEffect } from 'react';
import axios from 'axios';
import SearchableSelect from '../components/SearchableSelect';
import { BookOpen, RotateCcw, X, DollarSign } from 'lucide-react';

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [showIssue, setShowIssue] = useState(false);
  const [issueForm, setIssueForm] = useState({ memberId: '', bookId: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fn = async () => {
      const [loansRes, booksRes, membersRes] = await Promise.all([
        axios.get('/api/loans'),
        axios.get('/api/books'),
        axios.get('/api/members'),
      ]);
      setLoans(loansRes.data);
      setBooks(booksRes.data);
      setMembers(membersRes.data);
    };
    fn();
  }, []);

  const refresh = async () => {
    const [loansRes, booksRes, membersRes] = await Promise.all([
      axios.get('/api/loans'),
      axios.get('/api/books'),
      axios.get('/api/members'),
    ]);
    setLoans(loansRes.data);
    setBooks(booksRes.data);
    setMembers(membersRes.data);
  };

  const handleIssue = async () => {
    try {
      const res = await axios.post('/api/loans/issue', issueForm);
      setMessage(`Book issued! Due: ${new Date(res.data.dueDate).toLocaleDateString()}`);
      setShowIssue(false); setIssueForm({ memberId: '', bookId: '' });
      refresh();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Error');
    }
  };

  const handleReturn = async (loanId) => {
    try {
      const res = await axios.post('/api/loans/return', { loanId });
      if (res.data.fine > 0) {
        setMessage(`Returned! Fine: $${res.data.fine.toFixed(2)}`);
      } else {
        setMessage('Book returned on time!');
      }
      refresh();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Error');
    }
  };

  const isOverdue = (dueDate) => new Date(dueDate) < new Date();

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Loan Management</h2>
        <button onClick={() => setShowIssue(true)} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
          <BookOpen className="h-4 w-4" /> Issue Book
        </button>
      </div>

      {message && (
        <div className="mb-4 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg flex justify-between items-center">
          <span>{message}</span>
          <button onClick={() => setMessage('')}><X className="h-4 w-4" /></button>
        </div>
      )}

      {showIssue && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Issue Book</h3>
              <button onClick={() => setShowIssue(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <SearchableSelect
                options={members}
                value={issueForm.memberId}
                onChange={(id) => setIssueForm({ ...issueForm, memberId: id })}
                placeholder="Select Member"
                filterKey="fullName"
              />
              <SearchableSelect
                options={books.filter(b => b.availableCopies > 0)}
                value={issueForm.bookId}
                onChange={(id) => setIssueForm({ ...issueForm, bookId: id })}
                placeholder="Select Book"
                filterKey="title"
              />
              <button onClick={handleIssue} className="w-full py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800">
                Issue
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
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Issued</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Due</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Status</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Fine</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loans.map((loan) => (
              <tr key={loan.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">{loan.member?.fullName}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{loan.book?.title}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(loan.issueDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(loan.dueDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-center">
                  {loan.returnDate ? (
                    <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Returned</span>
                  ) : isOverdue(loan.dueDate) ? (
                    <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Overdue</span>
                  ) : (
                    <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Active</span>
                  )}
                </td>
                <td className="px-6 py-4 text-center">
                  {loan.fine ? (
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${loan.fine.paid ? 'text-green-600' : 'text-red-600'}`}>
                      <DollarSign className="h-3 w-3" />
                      {loan.fine.amount.toFixed(2)} {loan.fine.paid ? '(paid)' : '(unpaid)'}
                    </span>
                  ) : '-'}
                </td>
                <td className="px-6 py-4 text-center">
                  {!loan.returnDate && (
                    <button onClick={() => handleReturn(loan.id)} className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100">
                      <RotateCcw className="h-3 w-3" /> Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
