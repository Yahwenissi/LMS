import { useState, useEffect } from 'react';
import axios from 'axios';
import Spinner from '../components/Spinner';
import { BarChart3, Download } from 'lucide-react';
import jsPDF from 'jspdf';

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [allLoans, setAllLoans] = useState([]);

  useEffect(() => {
    const fn = async () => {
      const [s, l] = await Promise.all([
        axios.get('/api/reports/summary'),
        axios.get('/api/reports/loans'),
      ]);
      setSummary(s.data);
      setAllLoans(l.data);
    };
    fn();
  }, []);

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Library Report', 14, 20);
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    doc.text('', 14, 40);
    if (summary) {
      doc.text(`Total Books: ${summary.totalBooks}`, 14, 50);
      doc.text(`Total Members: ${summary.totalMembers}`, 14, 58);
      doc.text(`Active Loans: ${summary.activeLoans}`, 14, 66);
      doc.text(`Overdue Books: ${summary.overdueLoans}`, 14, 74);
      doc.text(`Total Fines: $${summary.totalFines.toFixed(2)}`, 14, 82);
    }
    doc.save('library-report.pdf');
  };

  if (!summary) return <Spinner />;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Reports</h2>
        <button onClick={downloadPDF} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
          <Download className="h-4 w-4" /> Download PDF
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {Object.entries(summary).map(([key, val]) => (
          <div key={key} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center card-hover">
            <p className="text-sm text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{typeof val === 'number' && key.includes('Fines') ? `$${val.toFixed(2)}` : val}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <BarChart3 className="h-5 w-5" /> All Loans
        </h3>
        <div className="overflow-auto max-h-96">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500">Member</th>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500">Book</th>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500">Issued</th>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500">Returned</th>
                <th className="text-right px-4 py-2 text-sm font-medium text-gray-500">Fine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {allLoans.map((loan) => (
                <tr key={loan.id} className="text-sm">
                  <td className="px-4 py-3">{loan.member?.fullName}</td>
                  <td className="px-4 py-3">{loan.book?.title}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(loan.issueDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-gray-500">{loan.returnDate ? new Date(loan.returnDate).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3 text-right">{loan.fine ? `$${loan.fine.amount.toFixed(2)}` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
