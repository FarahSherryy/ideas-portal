import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import logoImage from '../../assets/image.png';
import '../../styles/fonts.css';
import '../../styles/colors.css';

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
            Create Account
          </h1>
          
          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 text-lg font-medium mb-3 font-poppins">
                  Enter your Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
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
                  className="w-full py-4 px-8 rounded-md text-lg font-medium transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] font-poppins"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
                >
                  Next
                </button>

                <div className="text-center mt-6">
                  <button
                    type="button"
                    onClick={onToggleMode}
                    className="text-gray-600 hover:text-primary transition-all duration-200 ease-in-out font-poppins"
                    style={{ color: 'var(--color-text-light)' }}
                  >
                    Already have an account? <span className="underline font-medium" style={{ color: 'var(--color-primary)' }}>Sign in</span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleDetailsSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-lg font-medium mb-3 font-poppins">
                    Enter your Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full text-lg py-3 px-4 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 transition-colors font-poppins"
                    style={{ borderColor: 'var(--color-text-light)' }}
                    placeholder="Your full name"
                    autoFocus
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-lg font-medium mb-3 font-poppins">
                    Create your Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full text-lg py-3 px-4 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 transition-colors font-poppins"
                    style={{ borderColor: 'var(--color-text-light)' }}
                    placeholder="Create a password"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-lg font-medium mb-3 font-poppins">
                    Confirm your Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full text-lg py-3 px-4 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 transition-colors font-poppins"
                    style={{ borderColor: 'var(--color-text-light)' }}
                    placeholder="Confirm your password"
                    required
                  />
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
                  className="w-full py-4 px-8 rounded-md text-lg font-medium transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] font-poppins"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </button>

                <div className="text-center mt-6">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-gray-600 hover:text-primary transition-all duration-200 ease-in-out block w-full mb-4 font-poppins"
                    style={{ color: 'var(--color-text-light)' }}
                  >
                    ← Back to email
                  </button>
                  <button
                    type="button"
                    onClick={onToggleMode}
                    className="text-gray-600 hover:text-primary transition-all duration-200 ease-in-out font-poppins"
                    style={{ color: 'var(--color-text-light)' }}
                  >
                    Already have an account? <span className="underline font-medium" style={{ color: 'var(--color-primary)' }}>Sign in</span>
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
