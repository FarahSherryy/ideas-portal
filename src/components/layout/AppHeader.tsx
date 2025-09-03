import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Search, LogOut } from 'lucide-react';

interface AppHeaderProps {
  onNewIdea: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

const AppHeader: React.FC<AppHeaderProps> = ({ 
  onNewIdea, 
  searchTerm, 
  onSearchChange 
}) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <span className="credex">Credex</span>
          <span className="systems">Systems</span>
        </div>
        <span className="portal-text">Ideas Portal</span>
      </div>
      
      <div className="header-center">
        <div className="search-box">
          <Search className="w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search all ideas..." 
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>
      
      <div className="header-right">
        <button 
          className="add-btn"
          onClick={onNewIdea}
        >
          <span className="plus">+</span>
          Add New Idea
        </button>
        <div className="user-menu" style={{ position: 'relative' }}>
          <div 
            className="user-avatar"
            onClick={() => setShowUserMenu(!showUserMenu)}
            style={{ cursor: 'pointer' }}
          >
            <span>{user?.name ? user.name.charAt(0) : 'U'}</span>
          </div>
          <span 
            className="dropdown-arrow"
            onClick={() => setShowUserMenu(!showUserMenu)}
            style={{ cursor: 'pointer' }}
          >▼</span>
          
          {showUserMenu && (
            <div 
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '8px',
                width: '200px',
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                border: '1px solid #e2e8f0',
                zIndex: 50
              }}
            >
              <div style={{ 
                padding: '12px 16px', 
                borderBottom: '1px solid #e2e8f0'
              }}>
                <p style={{
                  fontSize: '14px',
                  fontWeight: 500,
                  margin: 0,
                  color: '#334155'
                }}>{user?.name}</p>
                <p style={{
                  fontSize: '12px',
                  margin: '4px 0 0 0',
                  color: '#64748b'
                }}>{user?.email}</p>
                {user?.role === 'admin' && (
                  <span style={{
                    display: 'inline-block',
                    marginTop: '8px',
                    padding: '2px 8px',
                    backgroundColor: '#fef3c7',
                    color: '#92400e',
                    fontSize: '12px',
                    borderRadius: '9999px'
                  }}>
                    Admin
                  </span>
                )}
              </div>
              <button 
                onClick={() => logout()}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  textAlign: 'left',
                  fontSize: '14px',
                  color: '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  border: 'none',
                  background: 'none',
                  transition: 'background-color 0.2s',
                  borderBottomLeftRadius: '8px',
                  borderBottomRightRadius: '8px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
