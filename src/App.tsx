import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './components/auth/LoginPage';
import { SignupPage } from './components/auth/SignupPage';
import ModernDashboard from './components/dashboard/ModernDashboard';

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [isSignupMode, setIsSignupMode] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading Ideas Portal...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return isSignupMode ? (
      <SignupPage onToggleMode={() => setIsSignupMode(false)} />
    ) : (
      <LoginPage onToggleMode={() => setIsSignupMode(true)} />
    );
  }

  return <ModernDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;