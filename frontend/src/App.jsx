import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import AppLayout from './components/AppLayout';
import DeveloperDashboard from './pages/DeveloperDashboard';

import UserDashboard from './pages/UserDashboard';
import TesterDashboard from './pages/TesterDashboard';
const Unauthorized = () => <div className="flex h-screen items-center justify-center text-white bg-slate-900">Unauthorized Access</div>;

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Protected Routes inside App Layout */}
          <Route element={<AppLayout />}>
            <Route path="/admin/*" element={<AdminDashboard />} />
            <Route path="/developer/*" element={<DeveloperDashboard />} />
            <Route path="/tester/*" element={<TesterDashboard />} />
            <Route path="/user/*" element={<UserDashboard />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Route>
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </AuthProvider>
    </Router>
  );
}

export default App;
