import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from './Spinner';

export function ProtectedRoute() {
  const { user, isLoading, authError, retryAuth } = useAuth();
  const location = useLocation();
  if (isLoading) return <div className="grid min-h-screen place-items-center"><Spinner /></div>;
  if (authError) {
    return (
      <div className="grid min-h-screen place-items-center px-5">
        <div className="max-w-md text-center">
          <p role="alert" className="text-sm leading-6 text-[#5e5873]">{authError}</p>
          <button
            type="button"
            onClick={retryAuth}
            className="mt-4 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8]"
          >
            Retry connection
          </button>
        </div>
      </div>
    );
  }
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}
