import React, { useState } from 'react';
import { User } from '../../types';
import { StorageService } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import { 
  UserPlus, 
  Mail, 
  AlertCircle, 
  CheckCircle,
  UserX,
  User as UserIcon,
  Search,
  Filter
} from 'lucide-react';

interface UserManagementProps {
  users: User[];
  onUserUpdated: () => void;
}

interface InviteFormData {
  name: string;
  email: string;
  role: 'client' | 'admin';
}

export const UserManagement: React.FC<UserManagementProps> = ({ users, onUserUpdated }) => {
  const { inviteUser } = useAuth();
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteData, setInviteData] = useState<InviteFormData>({
    name: '',
    email: '',
    role: 'client'
  });
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'client' | 'admin'>('all');

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    setInviteSuccess(null);
    
    // Basic validation
    if (!inviteData.name.trim() || !inviteData.email.trim()) {
      setInviteError('Name and email are required.');
      return;
    }
    
    // Email format validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(inviteData.email)) {
      setInviteError('Please enter a valid email address.');
      return;
    }
    
    // Check if user already exists
    const existingUser = users.find(u => u.email.toLowerCase() === inviteData.email.toLowerCase());
    if (existingUser) {
      setInviteError('A user with this email already exists.');
      return;
    }
    
    try {
      // Use the inviteUser function from AuthContext
      if (inviteUser) {
        const success = await inviteUser(inviteData.email, inviteData.name, inviteData.role);
        
        if (success) {
          setInviteSuccess(`User ${inviteData.name} has been invited successfully.`);
          // Reset form
          setInviteData({
            name: '',
            email: '',
            role: 'client'
          });
          // Close form after success
          setTimeout(() => {
            setShowInviteForm(false);
            setInviteSuccess(null);
          }, 3000);
          // Refresh user list
          onUserUpdated();
        } else {
          setInviteError('A user with this email already exists.');
        }
      } else {
        // Fallback to direct StorageService if AuthContext method not available
        const newUser: User = {
          id: `user-${Date.now()}`,
          email: inviteData.email,
          name: inviteData.name,
          role: inviteData.role,
          joinedAt: new Date()
        };
        
        StorageService.addUser(newUser);
        setInviteSuccess(`User ${inviteData.name} has been invited successfully.`);
        // Reset form
        setInviteData({
          name: '',
          email: '',
          role: 'client'
        });
        // Close form after success
        setTimeout(() => {
          setShowInviteForm(false);
          setInviteSuccess(null);
        }, 3000);
        // Refresh user list
        onUserUpdated();
      }
    } catch (error) {
      setInviteError('An error occurred while creating the user.');
      console.error('Error creating user:', error);
    }
  };

  // Delete a user
  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        StorageService.deleteUser(userId);
        onUserUpdated();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  // Function to format date
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    }).format(date);
  };
  
  // Filter and sort users
  const filteredUsers = users
    .filter(user => {
      // Apply search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.id.toLowerCase().includes(query)
        );
      }
      return true;
    })
    .filter(user => {
      // Apply role filter
      if (roleFilter !== 'all') {
        return user.role === roleFilter;
      }
      return true;
    })
    .sort((a, b) => b.joinedAt.getTime() - a.joinedAt.getTime()); // Sort by newest first

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-slate-200 flex justify-between items-center">
        <div>
          <h3 className="text-xl font-medium text-slate-800">User Management</h3>
          <p className="text-sm text-slate-500 mt-1">Invite and manage users of the idea portal</p>
        </div>
        <button 
          onClick={() => setShowInviteForm(true)}
          className="px-4 py-2 bg-credex-green-500 text-white rounded-lg hover:bg-credex-green-600 flex items-center gap-2"
        >
          <UserPlus size={18} />
          <span>Invite User</span>
        </button>
      </div>
      
      {/* Invite User Form */}
      {showInviteForm && (
        <div className="p-6 bg-slate-50 border-b border-slate-200">
          <div className="max-w-2xl mx-auto">
            <h4 className="text-lg font-medium text-slate-800 mb-4">Invite New User</h4>
            
            {inviteSuccess && (
              <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md flex items-start">
                <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                <span>{inviteSuccess}</span>
              </div>
            )}
            
            {inviteError && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md flex items-start">
                <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                <span>{inviteError}</span>
              </div>
            )}
            
            <form onSubmit={handleInviteSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input 
                    type="text"
                    value={inviteData.name}
                    onChange={(e) => setInviteData({...inviteData, name: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-credex-green-500 focus:border-credex-green-500"
                    placeholder="Enter user's full name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input 
                    type="email"
                    value={inviteData.email}
                    onChange={(e) => setInviteData({...inviteData, email: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-credex-green-500 focus:border-credex-green-500"
                    placeholder="Enter user's email"
                  />
                </div>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input 
                      type="radio"
                      checked={inviteData.role === 'client'}
                      onChange={() => setInviteData({...inviteData, role: 'client'})}
                      className="mr-2 text-credex-green-500 focus:ring-credex-green-500"
                    />
                    <span>Client</span>
                  </label>
                  <label className="flex items-center">
                    <input 
                      type="radio"
                      checked={inviteData.role === 'admin'}
                      onChange={() => setInviteData({...inviteData, role: 'admin'})}
                      className="mr-2 text-credex-green-500 focus:ring-credex-green-500"
                    />
                    <span>Administrator</span>
                  </label>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowInviteForm(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-credex-green-500 text-white rounded-lg hover:bg-credex-green-600 flex items-center gap-2"
                >
                  <Mail size={18} />
                  <span>Send Invite</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* User Filters */}
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-grow max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-credex-green-500 focus:border-credex-green-500"
              placeholder="Search users by name or email"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-slate-500" />
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | 'client' | 'admin')}
              className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-credex-green-500 focus:border-credex-green-500"
            >
              <option value="all">All Roles</option>
              <option value="client">Clients</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Users List */}
      <div>
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                User
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Email
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Role
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Joined
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {filteredUsers.length > 0 ? (
              filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-9 w-9 bg-credex-green-100 text-credex-green-600 rounded-full flex items-center justify-center">
                        <UserIcon size={16} />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-slate-900">{user.name}</div>
                        <div className="text-xs text-slate-500">ID: {user.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.role === 'admin' ? (
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                        Admin
                      </span>
                    ) : (
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        Client
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-500">{formatDate(user.joinedAt)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => handleDeleteUser(user.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <UserX className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                  <p className="text-slate-500">No users found matching your search criteria.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        {/* User Count */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
          <div className="text-sm text-slate-500">
            Showing <span className="font-medium">{filteredUsers.length}</span> out of <span className="font-medium">{users.length}</span> users
          </div>
        </div>
      </div>
    </div>
  );
};
