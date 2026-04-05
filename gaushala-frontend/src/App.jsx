import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Cows from './pages/Cows';
import CowDetail from './pages/CowDetail';
import CowForm from './pages/CowForm';
import Expenses from './pages/Expenses';

function App() {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <div className="app-loading">
        <div className="spinner" aria-hidden />
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cows" element={<Cows />} />
          <Route path="/cows/new" element={<CowForm />} />
          <Route path="/cows/:id/edit" element={<CowForm />} />
          <Route path="/cows/:id" element={<CowDetail />} />
          <Route path="/expenses" element={<Expenses />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}

export default App;
