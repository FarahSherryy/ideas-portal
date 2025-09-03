import React, { useState, useEffect, useMemo } from 'react';
import '../../styles/Dashboard.css';
import { Idea, ViewType, SortOption, IdeaStatus, Comment } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { StorageService } from '../../utils/storage';
import { IdeaDetail } from '../ideas/IdeaDetail';
import { NewIdeaModal } from '../ideas/NewIdeaModal';
import { ReviewQueueCard } from '../ideas/ReviewQueueCard';
import AppHeader from '../layout/AppHeader';
import { AdminDashboard } from '../admin/AdminDashboard';
import { 
  Home, 
  Lightbulb, 
  Heart, 
  Pin, 
  BarChart3, 
  Search,
  MessageCircle, 
  ThumbsUp, 
  Eye, 
  EyeOff,
  Lock,
  Download
} from 'lucide-react';

const ModernDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState<ViewType | 'private'>('all');
  const [currentFilter, setCurrentFilter] = useState<'all' | 'my' | 'popular' | 'recent'>('all');
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);
  const [showNewIdeaModal, setShowNewIdeaModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [filterByStatus, setFilterByStatus] = useState<IdeaStatus | 'all'>('all');
  const [privacyFilter, setPrivacyFilter] = useState<'all' | 'public' | 'private'>('all');
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);

  useEffect(() => {
    loadIdeas();
  }, []);
  
  // Update currentFilter when activeView changes
  useEffect(() => {
    switch(activeView) {
      case 'all':
        setCurrentFilter('all');
        setPrivacyFilter('all');
        break;
      case 'my-ideas':
        setCurrentFilter('my');
        setPrivacyFilter('all');
        break;
      case 'my-votes':
        // We need to handle this differently
        setCurrentFilter('all'); // Reset the current filter
        setPrivacyFilter('all');
        // The actual filtering will be done in the useMemo
        break;
      case 'pinned':
        // We need to handle this differently
        setCurrentFilter('all'); // Reset the current filter
        setPrivacyFilter('all');
        // The actual filtering will be done in the useMemo
        break;
      case 'private':
        setCurrentFilter('all');
        setPrivacyFilter('private');
        break;
      case 'review-queue':
        setCurrentFilter('all');
        setPrivacyFilter('private');
        break;
        setPrivacyFilter('private');
        setCurrentFilter('all');
        break;
    }
  }, [activeView]);

  const loadIdeas = () => {
    const allIdeas = StorageService.getIdeas();
    setIdeas(allIdeas);
  };

  const filteredAndSortedIdeas = useMemo(() => {
    // Handle the case when no user is logged in
    const userId = user?.id || '';
    const userRole = user?.role || 'user';
    
    let filtered = ideas.filter(idea => {
      // Privacy filter
      if (privacyFilter !== 'all') {
        if (privacyFilter === 'public' && !idea.isPublic) {
          return false;
        }
        if (privacyFilter === 'private') {
          // Only admin or the idea's author can see private ideas
          if (idea.isPublic || (userRole !== 'admin' && idea.authorId !== userId)) {
            return false;
          }
        }
      }
      
      // Base visibility filter (always applied)
      if (!idea.isPublic && userRole !== 'admin' && idea.authorId !== userId) {
        return false;
      }

      // Handle activeView-specific filtering
      if (activeView === 'my-votes' && user) {
        return idea.votes.includes(user.id);
      }
      
      if (activeView === 'pinned') {
        return idea.isPinned;
      }

      if (activeView === 'private') {
        return !idea.isPublic;
      }

      if (activeView === 'review-queue' && userRole === 'admin') {
        return !idea.isPublic && idea.status === 'needs-review';
      }

      if (activeView === 'my-ideas' && user) {
        return idea.authorId === userId;
      }

      // Current filter (main navigation)
      switch (currentFilter) {
        case 'my':
          return idea.authorId === userId;
        case 'popular':
          // Filter by number of votes - top 25%
          return true; // We'll sort by popularity later
        case 'recent':
          // Show ideas from last 7 days
          const sevenDaysAgo = new Date(new Date().getTime() - 7 * 24 * 60 * 60 * 1000);
          return idea.createdAt >= sevenDaysAgo;
        default:
          return true;
      }
    });

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(idea =>
        idea.title.toLowerCase().includes(term) ||
        idea.description.toLowerCase().includes(term) ||
        idea.authorName.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (filterByStatus !== 'all') {
      filtered = filtered.filter(idea => idea.status === filterByStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return b.createdAt.getTime() - a.createdAt.getTime();
        case 'trending':
          // Simplified - in real app, would track vote timestamps
          const aRecentVotes = a.votes.length;
          const bRecentVotes = b.votes.length;
          return bRecentVotes - aRecentVotes;
        case 'popular':
          return b.votes.length - a.votes.length;
        case 'updated':
          return b.updatedAt.getTime() - a.updatedAt.getTime();
        default:
          return 0;
      }
    });

    return filtered;
  }, [ideas, searchTerm, sortBy, filterByStatus, privacyFilter, user, currentFilter, activeView]);

  const pinnedIdeas = useMemo(() => {
    return ideas.filter(idea => {
      return idea.isPinned && (
        idea.isPublic || 
        (user && user.role === 'admin') || 
        (user && idea.authorId === user.id)
      );
    });
  }, [ideas, user]);

  const ideasCount = useMemo(() => {
    const visibleIdeas = ideas.filter((idea: Idea) => 
      idea.isPublic || 
      (user && user.role === 'admin') || 
      (user && idea.authorId === user.id)
    );
    return {
      all: visibleIdeas.length,
      myIdeas: user ? ideas.filter((idea: Idea) => idea.authorId === user.id).length : 0,
      myVotes: user ? ideas.filter((idea: Idea) => idea.votes.includes(user.id)).length : 0,
      pinned: ideas.filter((idea: Idea) => 
        idea.isPinned && (
          idea.isPublic || 
          (user && user.role === 'admin') || 
          (user && idea.authorId === user.id)
        )
      ).length,
      private: user && user.role === 'admin' ? ideas.filter((idea: Idea) => !idea.isPublic).length : 0
    };
  }, [ideas, user]);

  const handleVote = (ideaId: string) => {
    if (user) {
      StorageService.toggleVote(ideaId, user.id);
      loadIdeas();
    }
  };

  const handleNewIdea = (title: string, description: string) => {
    if (user) {
      const newIdea: Idea = {
        id: `idea-${Date.now()}`,
        title,
        description,
        status: 'needs-review',
        authorId: user.id,
        authorName: user.name,
        createdAt: new Date(),
        updatedAt: new Date(),
        votes: [],
        isPublic: false, // All ideas are private by default
        isPinned: false,
        comments: []
      };
      
      StorageService.addIdea(newIdea);
      loadIdeas();
    }
  };

  const handleAddComment = (ideaId: string, content: string, parentId?: string) => {
    if (user) {
      const newComment: Comment = {
        id: `comment-${Date.now()}`,
        ideaId,
        authorId: user.id,
        authorName: user.name,
        content,
        createdAt: new Date(),
        parentId,
        replies: []
      };
      
      StorageService.addComment(newComment);
      loadIdeas();
    }
  };

  const handleUpdateStatus = (ideaId: string, status: IdeaStatus) => {
    const idea = ideas.find(i => i.id === ideaId);
    if (idea && user?.role === 'admin') {
      const updatedIdea = { ...idea, status, updatedAt: new Date() };
      StorageService.updateIdea(updatedIdea);
      loadIdeas();
      setSelectedIdea(updatedIdea);
    }
  };
  
  const handleEditIdea = (updatedIdea: Idea) => {
    if (updatedIdea && (user?.role === 'admin' || updatedIdea.authorId === user?.id)) {
      // Get the original idea to maintain some properties
      const originalIdea = ideas.find(i => i.id === updatedIdea.id);
      if (originalIdea) {
        // Create a merged idea with updated properties and original properties
        const mergedIdea = {
          ...originalIdea,
          title: updatedIdea.title,
          description: updatedIdea.description,
          status: updatedIdea.status,
          updatedAt: new Date()
        };
        
        // Use the StorageService to update the entire idea
        StorageService.updateIdea(mergedIdea);
        loadIdeas();
        
        // Update the selected idea
        setSelectedIdea(mergedIdea);
      }
    }
  };
  
  const handleEditComment = (ideaId: string, commentId: string, content: string) => {
    const idea = ideas.find(i => i.id === ideaId);
    if (idea && user) {
      const comment = idea.comments?.find(c => c.id === commentId);
      if (comment && (user.role === 'admin' || comment.authorId === user.id)) {
        // Update the comment
        StorageService.updateComment(ideaId, commentId, content);
        loadIdeas();
        
        // Update the selected idea
        if (selectedIdea && selectedIdea.id === ideaId) {
          const updatedIdea = ideas.find(i => i.id === ideaId);
          if (updatedIdea) setSelectedIdea(updatedIdea);
        }
      }
    }
  };

  const handleToggleVisibility = (ideaId: string) => {
    const idea = ideas.find(i => i.id === ideaId);
    if (idea && user?.role === 'admin') {
      const updatedIdea = { ...idea, isPublic: !idea.isPublic, updatedAt: new Date() };
      StorageService.updateIdea(updatedIdea);
      loadIdeas();
    }
  };
  
  const handleApproveIdea = (ideaId: string) => {
    const idea = ideas.find(i => i.id === ideaId);
    if (idea && user?.role === 'admin') {
      // Approve the idea by making it public and updating its status
      const updatedIdea = { 
        ...idea, 
        isPublic: true, 
        status: 'under-consideration' as IdeaStatus, 
        updatedAt: new Date() 
      };
      StorageService.updateIdea(updatedIdea);
      loadIdeas();
    }
  };
  
  const handleRejectIdea = (ideaId: string) => {
    const idea = ideas.find(i => i.id === ideaId);
    if (idea && user?.role === 'admin') {
      // Reject the idea by keeping it private but changing its status
      const updatedIdea = { 
        ...idea, 
        isPublic: false,
        status: 'wont-implement' as IdeaStatus, 
        updatedAt: new Date() 
      };
      StorageService.updateIdea(updatedIdea);
      loadIdeas();
    }
  };

  const handleDeleteIdea = (ideaId: string) => {
    if (user?.role === 'admin' && window.confirm('Are you sure you want to delete this idea?')) {
      StorageService.deleteIdea(ideaId);
      loadIdeas();
      setSelectedIdea(null);
    }
  };

  const getStatusClass = (status: IdeaStatus) => {
    const statusMap: Record<string, string> = {
      'needs-review': 'status-needs-review',
      'under-consideration': 'status-consideration',
      'planned': 'status-planned',
      'in-development': 'status-development',
      'completed': 'status-completed',
      'wont-implement': 'status-wont-implement'
    };
    return statusMap[status] || 'status-default';
  };
  
  const getStatusLabel = (status: IdeaStatus) => {
    switch (status) {
      case 'needs-review': return 'Needs Review';
      case 'under-consideration': return 'Under Consideration';
      case 'planned': return 'Planned';
      case 'in-development': return 'In Development';
      case 'completed': return 'Completed';
      case 'wont-implement': return "Won't Implement";
      default: return status;
    }
  };

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'home': return <Home className="w-4 h-4" />;
      case 'lightbulb': return <Lightbulb className="w-4 h-4" />;
      case 'heart': return <Heart className="w-4 h-4" />;
      case 'pin': return <Pin className="w-4 h-4" />;
      case 'analytics': return <BarChart3 className="w-4 h-4" />;
      case 'search': return <Search className="w-4 h-4" />;
      case 'comment': return <MessageCircle className="w-4 h-4" />;
      case 'thumbsUp': return <ThumbsUp className="w-4 h-4" />;
      case 'lock': return <Lock className="w-4 h-4" />;
      default: return null;
    }
  };
  
  const navigationItems = [
    { id: 'all', label: 'All Ideas', icon: 'home' },
    { id: 'my-ideas', label: 'My Ideas', icon: 'lightbulb' },
    { id: 'my-votes', label: 'My Votes', icon: 'heart' },
    { id: 'pinned', label: 'Pinned Ideas', icon: 'pin' }
  ];

  // Export ideas function for admin
  const handleExportIdeas = () => {
    if (!user || user.role !== 'admin') return;
    
    // Get ideas based on current filters
    const ideasToExport = filteredAndSortedIdeas;
    
    // Convert to CSV
    const headers = ['ID', 'Title', 'Description', 'Status', 'Author', 'Created Date', 'Votes', 'Comments', 'Public'];
    
    const csvContent = [
      headers.join(','),
      ...ideasToExport.map(idea => [
        idea.id,
        `"${idea.title.replace(/"/g, '""')}"`,
        `"${idea.description.replace(/"/g, '""')}"`,
        idea.status,
        idea.authorName,
        new Date(idea.createdAt).toISOString(),
        idea.votes.length,
        idea.comments.length,
        idea.isPublic ? 'Yes' : 'No'
      ].join(','))
    ].join('\n');
    
    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.setAttribute('href', url);
    link.setAttribute('download', `ideas-export-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Count for review queue ideas (needs review status)
  const reviewQueueCount = useMemo(() => {
    if (!user || user.role !== 'admin') return 0;
    
    // Count all ideas that have "needs-review" status
    return ideas.filter(idea => idea.status === 'needs-review').length;
  }, [ideas, user]);
  
  const adminItems = user?.role === 'admin' ? [
    { id: 'review-queue', label: 'Review Queue', icon: 'lightbulb', count: reviewQueueCount },
    { id: 'private', label: 'Private Ideas', icon: 'lock', count: 0 },
    { id: 'admin-dashboard', label: 'Admin Dashboard', icon: 'analytics', count: 0 }
  ] : [];

  // Show admin dashboard
  if (showAdminDashboard && user?.role === 'admin') {
    return (
      <div className="dashboard">
        <header className="header">
          <div className="header-left">
            <button 
              className="back-button"
              onClick={() => setShowAdminDashboard(false)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#2D5A27',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              &larr; Back to Ideas Portal
            </button>
          </div>
          <div className="header-right">
            <div className="user-menu">
              <div className="user-avatar">
                {user?.name.charAt(0) || 'A'}
              </div>
              <span className="dropdown-arrow">▼</span>
            </div>
          </div>
        </header>
        <div className="main-layout">
          <main className="content" style={{ paddingTop: 0 }}>
            <AdminDashboard />
          </main>
        </div>
      </div>
    );
  }

  if (selectedIdea) {
    // Find updated idea data
    const currentIdea = ideas.find(i => i.id === selectedIdea.id) || selectedIdea;
    
    return (
      <div className="dashboard">
        <header className="header">
          <div className="header-left">
            <button 
              className="back-button"
              onClick={() => setSelectedIdea(null)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#2D5A27',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              &larr; Back to Ideas
            </button>
          </div>
          <div className="header-right">
            <div className="user-menu">
              <div className="user-avatar">
                {user?.name.charAt(0) || 'U'}
              </div>
              <span className="dropdown-arrow">▼</span>
            </div>
          </div>
        </header>
        <div className="main-layout">
          <main className="content" style={{ paddingTop: 0 }}>
            <IdeaDetail
              idea={currentIdea}
              onBack={() => setSelectedIdea(null)}
              onVote={handleVote}
              onAddComment={handleAddComment}
              onUpdateStatus={handleUpdateStatus}
              onDeleteIdea={handleDeleteIdea}
              onTogglePublic={handleToggleVisibility}
              onEditIdea={handleEditIdea}
              onEditComment={handleEditComment}
            />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <AppHeader
        onNewIdea={() => setShowNewIdeaModal(true)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <div className="main-layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <nav className="nav-menu">
            {navigationItems.map(item => (
              <button
                key={item.id}
                className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                onClick={() => setActiveView(item.id as ViewType)}
              >
                <span className="nav-icon">{renderIcon(item.icon)}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            ))}

            {adminItems.length > 0 && (
              <div className="admin-section">
                <h4 className="admin-title">ADMIN TOOLS</h4>
                {adminItems.map(item => (
                  <button 
                    key={item.id}
                    className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                    onClick={() => {
                      if (item.id === 'admin-dashboard') {
                        setShowAdminDashboard(true);
                      } else {
                        setActiveView(item.id as ViewType | 'private');
                      }
                    }}
                  >
                    <span className="nav-icon">{renderIcon(item.icon)}</span>
                    <span className="nav-label">{item.label}</span>
                    
                    {/* Only show counter for Review Queue */}
                    {item.id === 'review-queue' && item.count > 0 && (
                      <span className="nav-count bg-red-100 text-red-600 font-medium flex items-center justify-center" style={{
                        backgroundColor: '#FECACA',
                        color: '#DC2626',
                        fontWeight: '600',
                        animation: item.count > 3 ? 'pulse 2s infinite' : 'none'
                      }}>
                        {item.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="content">
          {/* Pinned Section */}
          {pinnedIdeas.length > 0 && (
            <section className="pinned-section">
              <h2 className="section-title">
                <span className="pin-icon"><Pin className="w-4 h-4" /></span>
                Pinned ideas
              </h2>
              
              {pinnedIdeas.map((idea: Idea) => (
                <div 
                  key={idea.id} 
                  className="idea-card pinned"
                  onClick={() => setSelectedIdea(idea)}
                >
                  <div className="card-header">
                    <span className={`status-badge ${getStatusClass(idea.status)}`}>
                      {getStatusLabel(idea.status)}
                    </span>
                    <div className="card-actions">
                      <span className="action-item">
                        <MessageCircle className="w-4 h-4" /> {idea.comments.length}
                      </span>
                      <span 
                        className={`action-item vote ${user && idea.votes.includes(user.id) ? 'voted' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleVote(idea.id);
                        }}
                      >
                        <ThumbsUp className="w-4 h-4" /> {idea.votes.length}
                      </span>
                    </div>
                  </div>
                  <h3 className="card-title">{idea.title}</h3>
                  <p className="card-description">{idea.description}</p>
                  <div className="card-footer">
                    <span className="author">{idea.authorName}</span>
                    <span className="date">{new Date(idea.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Controls */}
          <div className="controls">
            <div className="control-group">
              <label>Sort by:</label>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="trending">Trending</option>
                <option value="recent">Recent</option>
                <option value="popular">Popular</option>
                <option value="updated">Recently Updated</option>
              </select>
            </div>
            
            <div className="control-group">
              <label>Filter by status:</label>
              <select 
                value={filterByStatus} 
                onChange={(e) => setFilterByStatus(e.target.value as IdeaStatus | 'all')}
              >
                <option value="all">All Statuses</option>
                <option value="needs-review">Needs Review</option>
                <option value="under-consideration">Under Consideration</option>
                <option value="planned">Planned</option>
                <option value="in-development">In Development</option>
                <option value="completed">Completed</option>
                <option value="wont-implement">Won't Implement</option>
              </select>
            </div>

            <div className="control-group">
              <label>
                <span className="flex items-center gap-1">
                  {privacyFilter === 'public' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                  ) : privacyFilter === 'private' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.85.84 6.71 2.26M22 22l-7-7m-1-6v6m-3-3h6"></path>
                    </svg>
                  )}
                  Visibility:
                </span>
              </label>
              <select 
                value={privacyFilter} 
                onChange={(e) => setPrivacyFilter(e.target.value as 'all' | 'public' | 'private')}
                className={`${
                  privacyFilter === 'public' ? 'border-green-300 bg-green-50 text-green-800' : 
                  privacyFilter === 'private' ? 'border-amber-300 bg-amber-50 text-amber-800' : ''
                }`}
              >
                <option value="all">All Ideas</option>
                <option value="public">Public Only</option>
                {user?.role === 'admin' && (
                  <option value="private">Private Only</option>
                )}
              </select>
            </div>
            
            <span className="results-text">Showing {filteredAndSortedIdeas.length} ideas</span>
            
            {/* Export Button (Admin Only) */}
            {user?.role === 'admin' && (
              <button 
                className="export-button"
                onClick={handleExportIdeas}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: '#2D5A27',
                  color: 'white',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                <Download className="w-4 h-4" /> Export Ideas
              </button>
            )}
          </div>

          {/* Ideas List */}
          <section className="ideas-list">
            {filteredAndSortedIdeas
              .filter((idea: Idea) => !idea.isPinned)
              .map((idea: Idea) => {
                // Show specialized review queue card for review queue items
                if (activeView === 'review-queue') {
                  return (
                    <ReviewQueueCard
                      key={idea.id}
                      idea={idea}
                      onClick={() => setSelectedIdea(idea)}
                      onApprove={handleApproveIdea}
                      onReject={handleRejectIdea}
                    />
                  );
                }
                
                // Default card for other views
                return (
                  <div 
                    key={idea.id} 
                    className="idea-card"
                    onClick={() => setSelectedIdea(idea)}
                  >
                    <div className="card-header">
                      <span className={`status-badge ${getStatusClass(idea.status)}`}>
                        {getStatusLabel(idea.status)}
                      </span>
                      <div className="card-actions">
                        <span className="action-item">
                          <MessageCircle className="w-4 h-4" /> {idea.comments.length}
                        </span>
                        <div className="relative">
                          <button 
                            className={`action-item vote ${user && idea.votes.includes(user.id) ? 'voted' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              
                              // Create temporary animation element
                              if (user && !idea.votes.includes(user.id)) {
                                const tempEl = document.createElement('div');
                                tempEl.className = 'vote-animation';
                                tempEl.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-thumbs-up"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>';
                                
                                // Position the animation at the mouse position
                                const rect = e.currentTarget.getBoundingClientRect();
                                tempEl.style.position = 'fixed';
                                tempEl.style.left = `${rect.left + rect.width/2}px`;
                                tempEl.style.top = `${rect.top}px`;
                                tempEl.style.zIndex = '9999';
                                tempEl.style.color = '#2D5A27';
                                tempEl.style.animation = 'float-up 1s ease-out forwards';
                                
                                document.body.appendChild(tempEl);
                                
                                // Remove the element after animation completes
                                setTimeout(() => {
                                  document.body.removeChild(tempEl);
                                }, 1000);
                              }
                              
                              handleVote(idea.id);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 12px',
                              borderRadius: '50px',
                              fontSize: '14px',
                              fontWeight: user && idea.votes.includes(user.id) ? 'bold' : 'normal',
                              backgroundColor: user && idea.votes.includes(user.id) ? '#e5edda' : 'transparent',
                              border: user && idea.votes.includes(user.id) ? '1px solid #2D5A27' : 'none',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <ThumbsUp 
                              className={`w-4 h-4 ${user && idea.votes.includes(user.id) ? 'fill-current' : ''}`} 
                              style={{
                                transform: user && idea.votes.includes(user.id) ? 'scale(1.2)' : 'scale(1)',
                                transition: 'transform 0.2s ease'
                              }}
                            /> 
                            <span>{idea.votes.length}</span>
                          </button>
                          
                          {/* Tooltip */}
                          <div className="vote-tooltip" style={{
                            position: 'absolute',
                            top: '-30px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            backgroundColor: '#333',
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            opacity: '0',
                            pointerEvents: 'none',
                            whiteSpace: 'nowrap',
                            transition: 'opacity 0.2s',
                          }}>
                            {user && idea.votes.includes(user.id) ? 'Remove your vote' : 'Support this idea'}
                            <div style={{
                              position: 'absolute',
                              bottom: '-4px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              width: '0',
                              height: '0',
                              borderLeft: '4px solid transparent',
                              borderRight: '4px solid transparent',
                              borderTop: '4px solid #333',
                            }}></div>
                          </div>
                        </div>
                        {user?.role === 'admin' && (
                          <span 
                            className="action-item visibility"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleVisibility(idea.id);
                            }}
                            title={idea.isPublic ? "Make private" : "Make public"}
                          >
                            {idea.isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="card-title">{idea.title}</h3>
                    <p className="card-description">{idea.description}</p>
                    <div className="card-footer">
                      <span className="author">{idea.authorName}</span>
                      <span className="date">{new Date(idea.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })}
          </section>
        </main>
      </div>

      {/* New Idea Modal */}
      <NewIdeaModal
        isOpen={showNewIdeaModal}
        onSubmit={(title, description) => {
          handleNewIdea(title, description);
          setShowNewIdeaModal(false);
        }}
        onClose={() => setShowNewIdeaModal(false)}
      />
    </div>
  );
};

export default ModernDashboard;
