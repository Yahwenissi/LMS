import { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, Trash2, X } from 'lucide-react';

export default function Members() {
  const { addToast } = useToast();
  const [members, setMembers] = useState([]);
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', membershipType: 'Student' });

  useEffect(() => {
    const fn = async () => {
      const params = query ? { q: query } : {};
      const res = await axios.get('/api/members', { params });
      setMembers(res.data);
    };
    fn();
  }, [query]);

  const refresh = async () => {
    const params = query ? { q: query } : {};
    const res = await axios.get('/api/members', { params });
    setMembers(res.data);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        await axios.put(`/api/members/${editing.id}`, form);
      } else {
        await axios.post('/api/members', form);
      }
      setShowForm(false);
      setEditing(null);
      setForm({ fullName: '', email: '', phone: '', membershipType: 'Student' });
      refresh();
    } catch (err) {
      addToast(err.response?.data?.error || 'Error saving member', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/members/${id}`);
      addToast('Member deleted', 'success');
      refresh();
    } catch (err) {
      addToast(err.response?.data?.error || 'Cannot delete', 'error');
    }
  };

  const startEdit = (member) => {
    setEditing(member);
    setForm({ fullName: member.fullName, email: member.email, phone: member.phone || '', membershipType: member.membershipType });
    setShowForm(true);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Members</h2>
        <button onClick={() => { setEditing(null); setForm({ fullName: '', email: '', phone: '', membershipType: 'Student' }); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
          <Plus className="h-4 w-4" /> Add Member
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
        />
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{editing ? 'Edit Member' : 'Add Member'}</h3>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <input placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900" />
              <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900" />
              <select value={form.membershipType} onChange={(e) => setForm({ ...form, membershipType: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-slate-900">
                <option>Student</option>
                <option>Staff</option>
                <option>Public</option>
              </select>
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
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Name</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Email</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Phone</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Type</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{member.fullName}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{member.email}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{member.phone || '-'}</td>
                <td className="px-6 py-4 text-sm">{member.membershipType}</td>
                <td className="px-6 py-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => startEdit(member)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"><Edit2 className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(member.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
