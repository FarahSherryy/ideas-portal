import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import logoImage from '../../assets/image.png';
import { StorageService } from '../../utils/storage';
import '../../styles/fonts.css';
import '../../styles/colors.css';
import '../../styles/LoginPage.css';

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

    // Debug log to check available users
    console.log('Available users before login attempt:');
    StorageService.debugUsers();
    console.log('Attempting to login with email:', email);
    
    const success = await login(email, password);
    
    if (!success) {
      console.error('Login failed for email:', email);
      setError(`Invalid credentials. You can try any of these demo accounts with password "password":
- admin@credex.com (Admin)
- client@example.com (Client - Jessica)
- demo@example.com (Demo Client)
- tester@example.com (Test User)`);
    } else {
      console.log('Login successful!');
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
    <div className="login-container">
      <div className="login-content">
        {/* Left Side - Login Form */}
        <div className="login-form-section">
          <div className="form-wrapper">
            <h1 className="welcome-title">Welcome to Ideas Portal!</h1>
            
            <div className={`transition-all duration-300 ease-in-out ${isTransitioning ? 'opacity-0 transform translate-x-4' : 'opacity-100 transform translate-x-0'}`}>
              {step === 'email' ? (
                <form onSubmit={handleEmailSubmit} className="space-y-6">
                  <div className="input-group">
                    <label className="input-label">Enter your Email Address:</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input"
                      placeholder="Email address"
                      autoFocus
                      required
                    />
                  </div>

                  {error && (
                    <div className="text-red-600 text-sm transition-all duration-200 ease-in-out">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="primary-button"
                  >
                    {isLoading ? 'Please wait...' : 'Next'}
                  </button>

                  <div className="signup-link">
                    <span>Don't have an account? </span>
                    <button
                      type="button"
                      onClick={onToggleMode}
                      className="link-primary"
                    >
                      Sign up
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handlePasswordSubmit} className="space-y-6">
                  <div className="input-group">
                    <label className="input-label">Enter your Password:</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-input"
                      placeholder="Password"
                      autoFocus
                      required
                    />
                    <div className="forgot-password">
                      <button
                        type="button"
                        className="link-secondary"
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

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="primary-button"
                  >
                    {isLoading ? 'Signing in...' : 'Login'}
                  </button>

                  <div className="signup-link">
                    <button
                      type="button"
                      onClick={handleBack}
                      className="link-secondary block w-full mb-2"
                    >
                      ← Back to email
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Right Side - Logo */}
        <div className="logo-section">
          <div className="logo-wrapper">
            {/* Using the actual logo image */}
            <img 
              src={logoImage} 
              alt="Ideas Portal Logo" 
              className="logo-image"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
