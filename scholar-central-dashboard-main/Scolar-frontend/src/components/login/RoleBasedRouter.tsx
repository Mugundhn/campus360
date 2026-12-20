
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const RoleBasedRouter: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [isRouting, setIsRouting] = useState(true);

  useEffect(() => {
    // Short delay to ensure authentication state is properly loaded
    const timer = setTimeout(() => {
      if (isLoading) {
        return; // Still loading, wait
      }

      if (!isAuthenticated) {
        navigate('/login');
        setIsRouting(false);
        return;
      }

      // Redirect based on user role
      switch (user?.role) {
        case 'Admin':
          navigate('/admin/dashboard');
          break;
        case 'Teacher':
          navigate('/teacher/dashboard');
          break;
        case 'Student':
          navigate('/student/dashboard');
          break;
        case 'Parent':
          navigate('/parent/dashboard');
          break;
        default:
          navigate('/login');
      }
      setIsRouting(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [isAuthenticated, user, navigate, isLoading]);

  if (isLoading || isRouting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="text-xl font-semibold text-primary mb-2">Scholar Central</div>
        <div className="text-gray-500">Loading your dashboard...</div>
        <div className="mt-4 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return null;
};

export default RoleBasedRouter;
