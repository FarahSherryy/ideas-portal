import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import logoImage from '../../assets/image.png';
import '../../styles/fonts.css';
import '../../styles/colors.css';
import '../../styles/LoginPage.css';

interface SignupPageProps {
  onToggleMode: () => void;
}

export const SignupPage: React.FC<SignupPageProps> = ({ onToggleMode }) => {
  const { signup, isLoading } = useAuth();
  const [step, setStep] = useState<'email' | 'details'>('email');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!formData.email) {
      setError('Please enter your email address');
      return;
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setIsTransitioning(true);
    setTimeout(() => {
      setStep('details');
      setIsTransitioning(false);
    }, 150);
  };

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!formData.name || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const success = await signup(formData.email, formData.password, formData.name);
    if (!success) {
      setError('An account with this email already exists');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleBack = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setStep('email');
      setError('');
      setIsTransitioning(false);
    }, 150);
  };

  return (
    <div className="login-container">
      <div className="login-content">
        {/* Left Side - Signup Form */}
        <div className="login-form-section">
          <div className="form-wrapper">
            <h1 className="welcome-title">Join Ideas Portal!</h1>
            
            <div className={`transition-all duration-300 ease-in-out ${isTransitioning ? 'opacity-0 transform translate-x-4' : 'opacity-100 transform translate-x-0'}`}>
              {step === 'email' ? (
                <form onSubmit={handleEmailSubmit} className="space-y-6">
                  <div className="input-group">
                    <label className="input-label">Enter your Email Address:</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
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
                    Next
                  </button>

                  <div className="signup-link">
                    <span>Already have an account? </span>
                    <button
                      type="button"
                      onClick={onToggleMode}
                      className="link-primary"
                    >
                      Sign in
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleDetailsSubmit} className="space-y-6">
                  <div className="input-group">
                    <label className="input-label">Enter your Full Name:</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Your full name"
                      autoFocus
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Create your Password:</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Create a password"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Confirm your Password:</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Confirm your password"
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
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                  </button>

                  <div className="signup-link">
                    <button
                      type="button"
                      onClick={handleBack}
                      className="link-secondary block w-full mb-2"
                    >
                      ← Back to email
                    </button>
                    <button
                      type="button"
                      onClick={onToggleMode}
                      className="link-secondary"
                    >
                      Already have an account? <span className="link-primary">Sign in</span>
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
            {/* If you want to use the text-based logo */}
            <div className="credex-logo">
              <span className="credex-text">Credex</span>
              <span className="systems-text">Systems</span>
            </div>
            
            {/* Or if you want to use the image logo */}
            {/* 
            <img 
              src={logoImage} 
              alt="Credex Systems Logo" 
              className="w-auto h-64"
            />
            */}
          </div>
        </div>
      </div>
    </div>
  );
};
