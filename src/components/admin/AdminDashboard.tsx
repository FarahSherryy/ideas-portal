import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { StorageService } from '../../utils/storage';
import { Idea, User } from '../../types';
import { 
  ClipboardCheck, 
  Users, 
  BarChart2, 
  ThumbsUp, 
  MessageSquare,
  Clock
} from 'lucide-react';
import { UserManagement } from './UserManagement';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Define tabs for the admin dashboard
type AdminTab = 'overview' | 'users' | 'statistics';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'year'>('month');
  const { user } = useAuth();
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = () => {
    const allIdeas = StorageService.getIdeas();
    const allUsers = StorageService.getUsers();
    setIdeas(allIdeas);
    setUsers(allUsers);
  };
  
  // Stats calculations
  const totalIdeas = ideas.length;
  const totalVotes = ideas.reduce((sum, idea) => sum + idea.votes.length, 0);
  const totalComments = ideas.reduce((sum, idea) => sum + idea.comments.length, 0);
  const activeUsers = users.filter(u => u.role === 'client').length;
  
  // Advanced Analytics
  const getTopIdeasByVotes = (limit = 5) => {
    return [...ideas]
      .sort((a, b) => b.votes.length - a.votes.length)
      .slice(0, limit);
  };
  
  const getMostActiveUsers = (limit = 5) => {
    // Count ideas per user
    const userActivity = users.map(user => {
      const userIdeas = ideas.filter(idea => idea.authorId === user.id).length;
      const userVotes = ideas.reduce((sum, idea) => 
        sum + (idea.votes.includes(user.id) ? 1 : 0), 0);
      const userComments = ideas.reduce((sum, idea) => 
        sum + idea.comments.filter(comment => comment.authorId === user.id).length, 0);
        
      return {
        id: user.id,
        name: user.name,
        role: user.role,
        activityScore: userIdeas * 3 + userVotes + userComments * 2, // Weight different activities
        ideas: userIdeas,
        votes: userVotes,
        comments: userComments
      };
    });
    
    return userActivity
      .sort((a, b) => b.activityScore - a.activityScore)
      .slice(0, limit);
  };
  
  // Get ideas created in the last 30 days
  const recentIdeasCount = (() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return ideas.filter(idea => idea.createdAt > thirtyDaysAgo).length;
  })();
  
  // Format date in a nice readable format
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 font-medium">You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-credex-green-600">Admin Dashboard</h1>
          <div className="text-sm text-slate-500">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
        
        {/* Admin Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-6">
          <button 
            className={`py-3 px-6 font-medium ${activeTab === 'overview' ? 'text-credex-green-600 border-b-2 border-credex-green-500' : 'text-slate-600 hover:text-credex-green-500'}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`py-3 px-6 font-medium ${activeTab === 'users' ? 'text-credex-green-600 border-b-2 border-credex-green-500' : 'text-slate-600 hover:text-credex-green-500'}`}
            onClick={() => setActiveTab('users')}
          >
            User Management
          </button>
          <button 
            className={`py-3 px-6 font-medium ${activeTab === 'statistics' ? 'text-credex-green-600 border-b-2 border-credex-green-500' : 'text-slate-600 hover:text-credex-green-500'}`}
            onClick={() => setActiveTab('statistics')}
          >
            Statistics
          </button>
        </div>
        
        {/* Dashboard Content */}
        <div className="mt-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Stats Cards Row */}
              <div className="md:col-span-4 bg-white p-6 rounded-lg shadow">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-credex-green-100 rounded-lg">
                    <ClipboardCheck className="h-6 w-6 text-credex-green-600" />
                  </div>
                  <h3 className="ml-3 text-lg font-medium text-slate-800">Idea Status</h3>
                </div>
                <div className="flex justify-between items-end">
                  <div className="text-3xl font-bold text-slate-800">{totalIdeas}</div>
                  <div className="text-sm text-slate-500">total ideas</div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="text-sm text-slate-600">Completion Rate</div>
                  <div className="mt-2 h-2 bg-slate-100 rounded-full">
                    <div 
                      className="h-2 bg-credex-green-500 rounded-full" 
                      style={{ width: `${Math.round((ideas.filter(i => i.status === 'completed').length / totalIdeas) * 100)}%` }}
                    ></div>
                  </div>
                  <div className="mt-1 text-xs text-slate-500 text-right">
                    {Math.round((ideas.filter(i => i.status === 'completed').length / totalIdeas) * 100)}% completed
                  </div>
                </div>
              </div>
              
              <div className="md:col-span-4 bg-white p-6 rounded-lg shadow">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-credex-gold-100 rounded-lg">
                    <ThumbsUp className="h-6 w-6 text-credex-gold-600" />
                  </div>
                  <h3 className="ml-3 text-lg font-medium text-slate-800">Total Engagement</h3>
                </div>
                <div className="flex justify-between items-end">
                  <div className="text-3xl font-bold text-slate-800">{totalVotes + totalComments}</div>
                  <div className="text-sm text-slate-500">votes & comments</div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">{totalVotes} votes</span>
                    <span className="text-slate-600">{totalComments} comments</span>
                  </div>
                  <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-2 bg-credex-gold-500 rounded-l-full" 
                      style={{ width: `${Math.round((totalVotes / (totalVotes + totalComments)) * 100)}%`, float: 'left' }}
                    ></div>
                    <div 
                      className="h-2 bg-blue-500 rounded-r-full" 
                      style={{ width: `${Math.round((totalComments / (totalVotes + totalComments)) * 100)}%`, float: 'left' }}
                    ></div>
                  </div>
                </div>
              </div>
              
              <div className="md:col-span-4 bg-white p-6 rounded-lg shadow">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="ml-3 text-lg font-medium text-slate-800">Users & Activity</h3>
                </div>
                <div className="flex justify-between items-end">
                  <div className="text-3xl font-bold text-slate-800">{users.length}</div>
                  <div className="text-sm text-slate-500">total users</div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">{users.filter(u => u.role === 'admin').length} admins</span>
                    <span className="text-slate-600">{users.filter(u => u.role === 'client').length} clients</span>
                  </div>
                  <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-2 bg-purple-500 rounded-l-full" 
                      style={{ width: `${Math.round((users.filter(u => u.role === 'admin').length / users.length) * 100)}%`, float: 'left' }}
                    ></div>
                    <div 
                      className="h-2 bg-credex-green-500 rounded-r-full" 
                      style={{ width: `${Math.round((users.filter(u => u.role === 'client').length / users.length) * 100)}%`, float: 'left' }}
                    ></div>
                  </div>
                </div>
              </div>
              
              {/* Top Ideas Section */}
              <div className="md:col-span-6 bg-white rounded-lg shadow">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="text-xl font-medium text-slate-800">Top Ideas by Votes</h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {getTopIdeasByVotes(5).map(idea => (
                    <div key={idea.id} className="p-4 hover:bg-slate-50">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 bg-credex-green-100 text-credex-green-600 rounded-full h-10 w-10 flex items-center justify-center mr-4">
                          <ThumbsUp className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-slate-800 truncate">{idea.title}</h4>
                          <p className="text-xs text-slate-500">by {idea.authorName}</p>
                        </div>
                        <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-credex-green-100 text-credex-green-800">
                          {idea.votes.length} votes
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Most Active Users */}
              <div className="md:col-span-6 bg-white rounded-lg shadow">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="text-xl font-medium text-slate-800">Most Active Users</h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {getMostActiveUsers(5).map(userActivity => (
                    <div key={userActivity.id} className="p-4 hover:bg-slate-50">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 bg-purple-100 text-purple-600 rounded-full h-10 w-10 flex items-center justify-center mr-4">
                          <Users className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-slate-800 truncate">{userActivity.name}</h4>
                          <p className="text-xs text-slate-500">{userActivity.role}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-slate-500">
                            {userActivity.ideas} ideas · {userActivity.votes} votes · {userActivity.comments} comments
                          </div>
                          <div className="mt-1 text-xs font-medium text-credex-green-600">
                            Activity score: {userActivity.activityScore}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Recent Activity Section */}
              <div className="md:col-span-12 bg-white rounded-lg shadow">
                <div className="p-6 border-b border-slate-200">
                  <h3 className="text-xl font-medium text-slate-800">Latest Activity</h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {ideas
                    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                    .slice(0, 5)
                    .map(idea => (
                      <div key={idea.id} className="p-6 hover:bg-slate-50">
                        <div className="flex justify-between mb-2">
                          <h4 className="font-medium text-slate-800">{idea.title}</h4>
                          <div className={`px-2 py-1 text-xs font-medium rounded-full ${
                            idea.status === 'completed' ? 'bg-green-100 text-green-800' :
                            idea.status === 'in-development' ? 'bg-orange-100 text-orange-800' :
                            idea.status === 'planned' ? 'bg-purple-100 text-purple-800' :
                            idea.status === 'under-consideration' ? 'bg-blue-100 text-blue-800' :
                            idea.status === 'wont-implement' ? 'bg-red-100 text-red-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {idea.status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                          </div>
                        </div>
                        <div className="flex items-center text-sm text-slate-500 mb-2">
                          <Clock className="h-3.5 w-3.5 mr-1" />
                          <span>Updated {formatDate(idea.updatedAt)}</span>
                        </div>
                        <p className="text-slate-600 line-clamp-2">{idea.description}</p>
                      </div>
                    ))
                  }
                  {ideas.length === 0 && (
                    <div className="p-6 text-center text-slate-500">
                      <p>No ideas available.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          

          
          {/* User Management Tab */}
          {activeTab === 'users' && (
            <UserManagement users={users} onUserUpdated={loadData} />
          )}
          
          {/* Statistics Tab */}
          {activeTab === 'statistics' && (
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-medium text-slate-800">Portal Statistics</h3>
                  <p className="text-sm text-slate-500 mt-1">Overall performance and engagement metrics</p>
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-slate-600">Time Range:</label>
                  <div className="flex border border-slate-300 rounded-md overflow-hidden">
                    <button 
                      onClick={() => setDateRange('week')}
                      className={`px-3 py-1 text-sm ${dateRange === 'week' ? 'bg-credex-green-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                    >
                      Week
                    </button>
                    <button 
                      onClick={() => setDateRange('month')}
                      className={`px-3 py-1 text-sm ${dateRange === 'month' ? 'bg-credex-green-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                    >
                      Month
                    </button>
                    <button 
                      onClick={() => setDateRange('year')}
                      className={`px-3 py-1 text-sm ${dateRange === 'year' ? 'bg-credex-green-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                    >
                      Year
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  {/* Total Ideas Card */}
                  <div className="p-6 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-slate-500">Total Ideas</p>
                        <p className="text-2xl font-bold mt-1">{totalIdeas}</p>
                        <p className="text-xs text-slate-400 mt-1">{recentIdeasCount} new in the last 30 days</p>
                      </div>
                      <div className="p-2 bg-credex-green-100 rounded">
                        <BarChart2 className="h-5 w-5 text-credex-green-600" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Total Votes Card */}
                  <div className="p-6 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-slate-500">Total Votes</p>
                        <p className="text-2xl font-bold mt-1">{totalVotes}</p>
                      </div>
                      <div className="p-2 bg-credex-gold-100 rounded">
                        <ThumbsUp className="h-5 w-5 text-credex-gold-600" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Total Comments Card */}
                  <div className="p-6 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-slate-500">Total Comments</p>
                        <p className="text-2xl font-bold mt-1">{totalComments}</p>
                      </div>
                      <div className="p-2 bg-blue-100 rounded">
                        <MessageSquare className="h-5 w-5 text-blue-600" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Active Users Card */}
                  <div className="p-6 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-slate-500">Active Users</p>
                        <p className="text-2xl font-bold mt-1">{activeUsers}</p>
                      </div>
                      <div className="p-2 bg-purple-100 rounded">
                        <Users className="h-5 w-5 text-purple-600" />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Idea Status Distribution Chart */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white p-6 rounded-lg shadow">
                    <h4 className="text-lg font-medium text-slate-800 mb-4">Idea Status Distribution</h4>
                    <div className="h-64">
                      <Doughnut 
                        data={{
                          labels: ['Needs Review', 'Under Consideration', 'Planned', 'In Development', 'Completed', 'Won\'t Implement'],
                          datasets: [{
                            data: [
                              ideas.filter(i => i.status === 'needs-review').length,
                              ideas.filter(i => i.status === 'under-consideration').length,
                              ideas.filter(i => i.status === 'planned').length,
                              ideas.filter(i => i.status === 'in-development').length,
                              ideas.filter(i => i.status === 'completed').length,
                              ideas.filter(i => i.status === 'wont-implement').length
                            ],
                            backgroundColor: [
                              '#FFC107', // Needs Review (amber)
                              '#3B82F6', // Under Consideration (blue)
                              '#10B981', // Planned (emerald)
                              '#6366F1', // In Development (indigo)
                              '#22C55E', // Completed (green)
                              '#EF4444'  // Won't Implement (red)
                            ],
                            borderColor: 'white',
                            borderWidth: 2
                          }]
                        }}
                        options={{
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              position: 'bottom'
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* User Activity Chart */}
                  <div className="bg-white p-6 rounded-lg shadow">
                    <h4 className="text-lg font-medium text-slate-800 mb-4">User Activity</h4>
                    <div className="h-64">
                      <Bar 
                        data={{
                          labels: ['Ideas Created', 'Votes Cast', 'Comments Made'],
                          datasets: [{
                            label: 'Activity Count',
                            data: [totalIdeas, totalVotes, totalComments],
                            backgroundColor: [
                              'rgba(16, 185, 129, 0.7)',  // Credex Green
                              'rgba(245, 158, 11, 0.7)',  // Credex Gold
                              'rgba(59, 130, 246, 0.7)'   // Blue
                            ],
                            borderColor: [
                              'rgb(16, 185, 129)',
                              'rgb(245, 158, 11)',
                              'rgb(59, 130, 246)'
                            ],
                            borderWidth: 1
                          }]
                        }}
                        options={{
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              display: false
                            }
                          },
                          scales: {
                            y: {
                              beginAtZero: true,
                              grid: {
                                color: 'rgba(0, 0, 0, 0.05)'
                              }
                            },
                            x: {
                              grid: {
                                display: false
                              }
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
                
                {/* Monthly Activity Trends */}
                <div className="mt-8 bg-white p-6 rounded-lg shadow">
                  <h4 className="text-lg font-medium text-slate-800 mb-4">Monthly Activity Trends</h4>
                  <div className="h-72">
                    <Line 
                      data={{
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
                        datasets: [
                          {
                            label: 'New Ideas',
                            data: [4, 6, 8, 7, 10, 12, 9, 11, 14],
                            borderColor: 'rgb(16, 185, 129)',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            fill: true,
                            tension: 0.4
                          },
                          {
                            label: 'User Engagement (Votes)',
                            data: [10, 15, 12, 18, 20, 25, 22, 28, 30],
                            borderColor: 'rgb(245, 158, 11)',
                            backgroundColor: 'rgba(245, 158, 11, 0.1)',
                            fill: true,
                            tension: 0.4
                          }
                        ]
                      }}
                      options={{
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'top'
                          }
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            grid: {
                              color: 'rgba(0, 0, 0, 0.05)'
                            }
                          },
                          x: {
                            grid: {
                              color: 'rgba(0, 0, 0, 0.05)'
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </div>
                
                {/* Detailed Metrics */}
                <div className="mt-8">
                  <h4 className="text-lg font-medium text-slate-800 mb-4">Detailed Metrics</h4>
                  <div className="bg-slate-50 p-6 rounded-lg">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      <div className="bg-white p-4 rounded shadow-sm">
                        <p className="text-sm font-medium text-slate-500">Needs Review</p>
                        <p className="text-xl font-bold mt-1">{ideas.filter(i => i.status === 'needs-review').length}</p>
                      </div>
                      <div className="bg-white p-4 rounded shadow-sm">
                        <p className="text-sm font-medium text-slate-500">Under Consideration</p>
                        <p className="text-xl font-bold mt-1">{ideas.filter(i => i.status === 'under-consideration').length}</p>
                      </div>
                      <div className="bg-white p-4 rounded shadow-sm">
                        <p className="text-sm font-medium text-slate-500">Planned</p>
                        <p className="text-xl font-bold mt-1">{ideas.filter(i => i.status === 'planned').length}</p>
                      </div>
                      <div className="bg-white p-4 rounded shadow-sm">
                        <p className="text-sm font-medium text-slate-500">In Development</p>
                        <p className="text-xl font-bold mt-1">{ideas.filter(i => i.status === 'in-development').length}</p>
                      </div>
                      <div className="bg-white p-4 rounded shadow-sm">
                        <p className="text-sm font-medium text-slate-500">Completed</p>
                        <p className="text-xl font-bold mt-1">{ideas.filter(i => i.status === 'completed').length}</p>
                      </div>
                      <div className="bg-white p-4 rounded shadow-sm">
                        <p className="text-sm font-medium text-slate-500">Won't Implement</p>
                        <p className="text-xl font-bold mt-1">{ideas.filter(i => i.status === 'wont-implement').length}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
