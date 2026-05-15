import { useState, useEffect } from 'react';
import axios from 'axios';
import Spinner from '../components/Spinner';
import { BookOpen, Users, BookCopy, AlertTriangle, DollarSign, ArrowUpRight } from 'lucide-react';

function AnimatedValue({ value, prefix = '' }) {

  return <span>{prefix}{typeof value === 'number' ? value.toLocaleString() : value}</span>;
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recentLoans, setRecentLoans] = useState([]);

  useEffect(() => {
    const fn = async () => {
      const [s, l] = await Promise.all([
        axios.get('/api/reports/summary'),
        axios.get('/api/reports/loans'),
      ]);
      setSummary(s.data);
      setRecentLoans(l.data.slice(0, 5));
    };
    fn();
  }, []);

  if (!summary) return <Spinner />;

  const cards = [
    { label: 'Total Books', value: summary.totalBooks, icon: BookOpen, gradient: 'from-blue-500 to-cyan-500', delay: 'delay-100' },
    { label: 'Total Members', value: summary.totalMembers, icon: Users, gradient: 'from-green-500 to-emerald-500', delay: 'delay-200' },
    { label: 'Active Loans', value: summary.activeLoans, icon: BookCopy, gradient: 'from-purple-500 to-pink-500', delay: 'delay-300' },
    { label: 'Overdue Books', value: summary.overdueLoans, icon: AlertTriangle, gradient: 'from-red-500 to-orange-500', delay: 'delay-400' },
    { label: 'Fines Collected', value: summary.totalFines, icon: DollarSign, gradient: 'from-yellow-500 to-amber-500', delay: 'delay-500', prefix: '$' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-500 mt-1">Library overview &amp; statistics</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-sm text-gray-600">Live</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5 mb-8">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover animate-slide-up ${card.delay}`}
          >
            <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${card.gradient} text-white mb-4 shadow-lg`}>
              <card.icon className="h-5 w-5" />
            </div>
            <p className="text-sm text-gray-500">{card.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              <AnimatedValue value={card.value} prefix={card.prefix || ''} />
            </p>
          </div>
        ))}
      </div>

      {recentLoans.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-slide-up delay-500">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            Recent Activity
            <ArrowUpRight className="h-4 w-4 text-gray-400" />
          </h3>
          <div className="space-y-3">
            {recentLoans.map((loan, i) => (
              <div key={loan.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0 animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                    <BookCopy className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{loan.book?.title}</p>
                    <p className="text-xs text-gray-500">{loan.member?.fullName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">{new Date(loan.issueDate).toLocaleDateString()}</p>
                  {loan.returnDate ? (
                    <span className="text-xs text-green-600 font-medium">Returned</span>
                  ) : (
                    <span className="text-xs text-yellow-600 font-medium">Active</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
