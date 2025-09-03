import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import logoImage from '../../assets/image.png';
import '../../styles/fonts.css';
import '../../styles/colors.css';

interface LoginPageProps {
  onToggleMode: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onToggleMode }) => {
  const { login, isLoading } = useAuth();
  const [step, setStep] = useState<'email' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setIsTransitioning(true);
    setTimeout(() => {
      setStep('password');
      setIsTransitioning(false);
    }, 150);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!password) {
      setError('Please enter your password');
      return;
    }

    const success = await login(email, password);
    if (!success) {
      setError('Invalid credentials. Try: admin@credex.com or client@example.com with password "password"');
    }
  };

  const handleBack = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setStep('email');
      setPassword('');
      setError('');
      setIsTransitioning(false);
    }, 150);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: 'var(--color-background)' }}>
      {/* Top Logo */}
      <div className="mb-8 flex flex-col items-center">
        <img 
          src={logoImage} 
          alt="Ideas Portal Logo" 
          className="w-40 h-auto mb-4"
        />
        <h2 className="text-2xl font-semibold text-gray-700 font-montserrat">Ideas Portal</h2>
      </div>
      
      {/* Form Container */}
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <div className={`w-full transition-all duration-300 ease-in-out ${isTransitioning ? 'opacity-0 transform translate-x-4' : 'opacity-100 transform translate-x-0'}`}>
          <h1 className="text-4xl font-bold mb-6 leading-tight font-montserrat" style={{ color: 'var(--color-primary)' }}>
            Welcome Back!
          </h1>
          
          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 text-lg font-medium mb-3 font-poppins">
                  Enter your Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-lg py-3 px-4 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 transition-colors font-poppins"
                  style={{ borderColor: 'var(--color-text-light)' }}
                  placeholder="Enter your email"
                  autoFocus
                  required
                />
              </div>

              {error && (
                <div className="text-red-600 text-sm transition-all duration-200 ease-in-out">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 px-8 rounded-md text-lg font-medium transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
                >
                  {isLoading ? 'Please wait...' : 'Next'}
                </button>

                <div className="text-center mt-6">
                  <button
                    type="button"
                    onClick={onToggleMode}
                    className="text-gray-600 hover:text-primary transition-all duration-200 ease-in-out font-poppins"
                    style={{ color: 'var(--color-text-light)' }}
                  >
                    Don't have an account? <span className="underline font-medium" style={{ color: 'var(--color-primary)' }}>Sign up</span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 text-lg font-medium mb-3 font-poppins">
                  Enter your Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-lg py-3 px-4 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors font-poppins"
                  style={{ borderColor: 'var(--color-text-light)' }}
                  placeholder="Enter your password"
                  autoFocus
                  required
                />
                <div className="text-right mt-2">
                  <button
                    type="button"
                    className="text-gray-600 hover:text-primary transition-colors text-sm font-poppins"
                    style={{ color: 'var(--color-text-light)' }}
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>

              {error && (
                <div className="text-red-600 text-sm transition-all duration-200 ease-in-out">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 px-8 rounded-md text-lg font-medium transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] btn-primary font-poppins"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
                >
                  {isLoading ? 'Signing in...' : 'Login'}
                </button>

                <div className="text-center mt-6">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-gray-600 hover:text-primary transition-all duration-200 ease-in-out block w-full mb-2 font-poppins"
                    style={{ color: 'var(--color-text-light)' }}
                  >
                    ← Back to email
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
      
      {/* Footer */}
      <div className="mt-8 text-center text-sm text-gray-500 font-poppins">
        © {new Date().getFullYear()} Ideas Portal. All rights reserved.
      </div>
    </div>
  );
};
