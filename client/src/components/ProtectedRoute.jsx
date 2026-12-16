import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-5 py-16">
        <div className="flex items-center gap-3 border-2 border-ink bg-white px-5 py-4 shadow-[4px_4px_0px_#18181B]">
          <span className="live-dot h-3 w-3 rounded-full border-2 border-ink bg-mintlive" />
          <span className="font-grotesk text-sm font-bold uppercase tracking-widest">Memuat sesi lapak...</span>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
