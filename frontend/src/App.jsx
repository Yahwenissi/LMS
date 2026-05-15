import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import Members from './pages/Members';
import Loans from './pages/Loans';
import Fines from './pages/Fines';
import Reservations from './pages/Reservations';
import MyAccount from './pages/MyAccount';
import Reports from './pages/Reports';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
          <Route path="/books" element={<ProtectedRoute><Layout><Books /></Layout></ProtectedRoute>} />
          <Route path="/members" element={<ProtectedRoute roles={['admin', 'librarian']}><Layout><Members /></Layout></ProtectedRoute>} />
          <Route path="/loans" element={<ProtectedRoute roles={['admin', 'librarian']}><Layout><Loans /></Layout></ProtectedRoute>} />
          <Route path="/fines" element={<ProtectedRoute roles={['admin', 'librarian']}><Layout><Fines /></Layout></ProtectedRoute>} />
          <Route path="/reservations" element={<ProtectedRoute roles={['admin', 'librarian']}><Layout><Reservations /></Layout></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute roles={['admin', 'librarian']}><Layout><Reports /></Layout></ProtectedRoute>} />
          <Route path="/my-account" element={<ProtectedRoute roles={['member']}><Layout><MyAccount /></Layout></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
