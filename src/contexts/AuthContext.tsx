import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType } from '../types';
import { StorageService } from '../utils/storage';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize storage and check for existing session
    StorageService.init();
    const currentUser = StorageService.getCurrentUser();
    
    // Convert joinedAt string back to Date object if needed
    if (currentUser && typeof currentUser.joinedAt === 'string') {
      currentUser.joinedAt = new Date(currentUser.joinedAt);
    }
    
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Demo authentication - in real app, this would be an API call
    const users = StorageService.getUsers();
    const foundUser = users.find(u => u.email === email);
    
    if (foundUser && password === 'password') { // Demo password
      setUser(foundUser);
      StorageService.setCurrentUser(foundUser);
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const signup = async (email: string, _password: string, name: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Check if user already exists
    const users = StorageService.getUsers();
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
      setIsLoading(false);
      return false;
    }
    
    // Create new user
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      name,
      role: 'client', // Default to client role
      joinedAt: new Date()
    };
    
    // In a real app, we would hash the password and store it
    // For demo purposes, we're prefixing with underscore to indicate it's unused
    
    StorageService.addUser(newUser);
    setUser(newUser);
    StorageService.setCurrentUser(newUser);
    setIsLoading(false);
    return true;
  };

  const logout = () => {
    setUser(null);
    StorageService.setCurrentUser(null);
  };
  
  const inviteUser = async (email: string, name: string, role: 'client' | 'admin'): Promise<boolean> => {
    // Check if user already exists
    const users = StorageService.getUsers();
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
      return false;
    }
    
    // Create new user
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      name,
      role,
      joinedAt: new Date()
    };
    
    StorageService.addUser(newUser);
    return true;
  };
  
  const getAllUsers = (): User[] => {
    return StorageService.getUsers();
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      signup, 
      logout, 
      isLoading,
      inviteUser,
      getAllUsers
    }}>
      {children}
    </AuthContext.Provider>
  );
};