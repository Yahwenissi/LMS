import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { BookOpen, Users, BookCopy, BarChart3, LogOut, LayoutDashboard, UserCircle, DollarSign, CalendarCheck } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['admin', 'librarian'] },
  { label: 'Books', icon: BookOpen, path: '/books', roles: ['admin', 'librarian', 'member'] },
  { label: 'Members', icon: Users, path: '/members', roles: ['admin', 'librarian'] },
  { label: 'Loans', icon: BookCopy, path: '/loans', roles: ['admin', 'librarian'] },
  { label: 'Fines', icon: DollarSign, path: '/fines', roles: ['admin', 'librarian'] },
  { label: 'Reservations', icon: CalendarCheck, path: '/reservations', roles: ['admin', 'librarian'] },
  { label: 'Reports', icon: BarChart3, path: '/reports', roles: ['admin', 'librarian'] },
  { label: 'My Account', icon: UserCircle, path: '/my-account', roles: ['member'] },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [unpaidFines, setUnpaidFines] = useState(0);

  useEffect(() => {
    const fn = async () => {
      if (user?.role === 'admin' || user?.role === 'librarian') {
        try {
          const res = await axios.get('/api/fines/unpaid-count');
          setUnpaidFines(res.data.count);
        } catch (err) { console.warn(err); }
      }
    };
    fn();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || '??';

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <aside className="w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-indigo-900 text-white flex flex-col shadow-2xl shrink-0">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-blue-500/20">
              <img src="/logo.jpg" alt="LMS" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-lg font-bold">LMS</h1>
              <p className="text-xs text-white/60">Library Management</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-3 py-2.5 bg-white/5 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xs font-bold shadow-md shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.username}</p>
              <p className="text-xs text-white/50 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => item.roles.includes(user?.role))
            .map((item, i) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{ animationDelay: `${i * 0.05}s` }}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-white/15 text-white shadow-lg shadow-black/10 font-medium'
                      : 'text-white/60 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className={`h-5 w-5 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
                  {item.label}
                  <div className="ml-auto flex items-center">
                    {item.label === 'Fines' && unpaidFines > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold bg-red-500 text-white rounded-full animate-pulse-glow">
                        {unpaidFines}
                      </span>
                    )}
                    {isActive && <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse ml-1" />}
                  </div>
                </Link>
              );
            })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-white/60 hover:bg-white/10 hover:text-white w-full transition-all duration-200"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">{children}</main>
    </div>
  );
}
