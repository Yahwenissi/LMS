import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { BookOpen, DollarSign, Clock, CalendarCheck } from 'lucide-react';

export default function MyAccount() {
  const { user } = useAuth();
  const [member, setMember] = useState(null);
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    const fn = async () => {
      if (!user?.memberId) return;
      const [mRes, rRes] = await Promise.all([
        axios.get(`/api/members/${user.memberId}`),
        axios.get(`/api/reservations/${user.memberId}`),
      ]);
      setMember(mRes.data);
      setReservations(rRes.data);
    };
    fn();
  }, [user]);

  if (!member) return <Spinner />;

  const activeLoans = member.loans?.filter((l) => !l.returnDate) || [];
  const fines = member.loans?.filter((l) => l.fine && !l.fine.paid) || [];
  const pendingReservations = reservations.filter((r) => r.status === 'pending');

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Account</h2>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-lg font-bold mb-4">Profile</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Name:</span> <span className="font-medium">{member.fullName}</span></div>
          <div><span className="text-gray-500">Email:</span> <span className="font-medium">{member.email}</span></div>
          <div><span className="text-gray-500">Phone:</span> <span className="font-medium">{member.phone || '-'}</span></div>
          <div><span className="text-gray-500">Type:</span> <span className="font-medium">{member.membershipType}</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-500" /> Current Loans
          </h3>
          {activeLoans.length === 0 ? (
            <p className="text-gray-400 text-sm">No active loans</p>
          ) : (
            <div className="space-y-3">
              {activeLoans.map((loan) => (
                <div key={loan.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{loan.book?.title}</p>
                    <p className="text-xs text-gray-500">Due: {new Date(loan.dueDate).toLocaleDateString()}</p>
                  </div>
                  <Clock className={`h-5 w-5 ${new Date(loan.dueDate) < new Date() ? 'text-red-500' : 'text-green-500'}`} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-yellow-500" /> Outstanding Fines
          </h3>
          {fines.length === 0 ? (
            <p className="text-gray-400 text-sm">No outstanding fines</p>
          ) : (
            <div className="space-y-3">
              {fines.map((loan) => (
                <div key={loan.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{loan.book?.title}</p>
                    <p className="text-xs text-gray-500">Due: {new Date(loan.dueDate).toLocaleDateString()}</p>
                  </div>
                  <span className="text-red-600 font-bold">${loan.fine.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-purple-500" /> Reservations
          </h3>
          {pendingReservations.length === 0 ? (
            <p className="text-gray-400 text-sm">No active reservations</p>
          ) : (
            <div className="space-y-3">
              {pendingReservations.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{r.book?.title}</p>
                    <p className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
