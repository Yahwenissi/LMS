import { useState, useEffect } from 'react';
import axios from 'axios';
import { DollarSign, CheckCircle, X } from 'lucide-react';

export default function Fines() {
  const [fines, setFines] = useState([]);
  const [message, setMessage] = useState('');

  const refresh = async () => {
    const res = await axios.get('/api/fines');
    setFines(res.data);
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refresh(); }, []);

  const handlePay = async (id) => {
    try {
      await axios.put(`/api/fines/${id}/pay`);
      setMessage('Fine marked as paid');
      refresh();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Error');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Fine Management</h2>
      </div>

      {message && (
        <div className="mb-4 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg flex justify-between items-center">
          <span>{message}</span>
          <button onClick={() => setMessage('')}><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Member</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Book</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-gray-500">Amount</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Status</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {fines.map((f) => (
              <tr key={f.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">{f.loan?.member?.fullName}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{f.loan?.book?.title}</td>
                <td className="px-6 py-4 text-sm text-right font-medium">${f.amount.toFixed(2)}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    f.paid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    <DollarSign className="h-3 w-3" />
                    {f.paid ? 'Paid' : 'Unpaid'}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  {!f.paid && (
                    <button onClick={() => handlePay(f.id)} className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100">
                      <CheckCircle className="h-3 w-3" /> Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {fines.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No fines</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
