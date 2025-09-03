import React, { useState } from 'react';
import { Idea, IdeaStatus } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { 
  MessageSquare, 
  ThumbsUp, 
  Edit, 
  Trash2, 
  X, 
  User as UserIcon,
  Send,
  AlertCircle,
  Lock,
  Globe
} from 'lucide-react';

interface IdeaDetailProps {
  idea: Idea | null;
  onBack: () => void;
  onVote: (ideaId: string) => void;
  onAddComment: (ideaId: string, content: string, parentId?: string) => void;
  onUpdateStatus: (ideaId: string, status: IdeaStatus) => void;
  onDeleteIdea: (ideaId: string) => void;
  onTogglePublic: (ideaId: string) => void;
  onEditIdea: (idea: Idea) => void;
  onEditComment: (ideaId: string, commentId: string, content: string) => void;
}

export const IdeaDetail: React.FC<IdeaDetailProps> = ({ 
  idea, 
  onBack, 
  onVote, 
  onAddComment,
  onUpdateStatus,
  onDeleteIdea,
  onTogglePublic,
  onEditIdea,
  onEditComment
}) => {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [showVisibilityDialog, setShowVisibilityDialog] = useState(false);
  const [showLikeNotification, setShowLikeNotification] = useState(false);
  const [statusToUpdate, setStatusToUpdate] = useState<IdeaStatus>('needs-review');
  const [showStatusUpdateSuccess, setShowStatusUpdateSuccess] = useState(false);
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
  
  if (!idea) return null;

  // Initialize the status dropdown with the current idea's status
  React.useEffect(() => {
    if (idea) {
      setStatusToUpdate(idea.status);
    }
  }, [idea]);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const handleVote = () => {
    if (!user || !idea) return;
    
    // Check if the user is already voted or is removing their vote
    const hasAlreadyVoted = user && idea.votes.includes(user.id);
    
    // Call the vote handler from props
    onVote(idea.id);
    
    // Show notification only when adding a vote, not when removing
    if (!hasAlreadyVoted) {
      setShowLikeNotification(true);
      
      // Hide notification after a delay
      setTimeout(() => {
        setShowLikeNotification(false);
      }, 2000);
    }
  };

  const handleSubmitComment = () => {
    if (!user || !idea || !newComment.trim()) return;
    onAddComment(idea.id, newComment.trim());
    setNewComment('');
  };

  const handleDeleteComment = (commentId: string) => {
    if (!user || !idea) return;
    onEditComment(idea.id, commentId, ''); // Empty content means delete
  };

  const handleSaveEdit = () => {
    if (!editedTitle.trim() || !editedDescription.trim() || !idea) return;
    
    const updatedIdea = {
      ...idea,
      title: editedTitle,
      description: editedDescription
      // Status is not updated here; only admins can change status via the admin panel
    };
    
    onEditIdea(updatedIdea);
    setEditMode(false);
  };

  const startEditing = () => {
    setEditedTitle(idea.title);
    setEditedDescription(idea.description);
    setEditMode(true);
  };

  // Only the author can edit their idea
  const canEdit = user && user.id === idea.authorId;
  
  // Function to get status color based on idea status
  const getStatusColor = (status: IdeaStatus) => {
    switch (status) {
      case 'needs-review':
        return 'bg-credex-gold-100 text-credex-gold-800';
      case 'under-consideration':
        return 'bg-purple-100 text-purple-800';
      case 'planned':
        return 'bg-blue-100 text-blue-800';
      case 'in-development':
        return 'bg-credex-gold-200 text-credex-gold-800';
      case 'completed':
        return 'bg-credex-green-100 text-credex-green-800';
      case 'wont-implement':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  // Function to handle visibility toggle with confirmation
  const handleToggleVisibility = () => {
    if (idea) {
      onTogglePublic(idea.id);
      setShowVisibilityDialog(false);
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto">
      {/* Visibility Confirmation Dialog */}
      {showVisibilityDialog && idea && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full animate-fade-in">
            <h3 className="text-lg font-semibold mb-4">
              {idea.isPublic ? 'Make Idea Private?' : 'Make Idea Public?'}
            </h3>
            <p className="text-slate-700 mb-6">
              {idea.isPublic 
                ? 'Are you sure you want to make this idea private? It will only be visible to administrators.'
                : 'Are you sure you want to make this idea public? It will be visible to all users.'}
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                onClick={() => setShowVisibilityDialog(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-credex-green-500 text-white rounded-lg hover:bg-credex-green-600 transition-colors"
                onClick={handleToggleVisibility}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Like Notification Popup */}
      {showLikeNotification && (
        <div className="fixed bottom-8 right-8 bg-credex-green-500 text-white px-6 py-4 rounded-lg shadow-lg z-50 flex items-center gap-3 animate-heart-beat">
          <ThumbsUp size={24} className="fill-white" />
          <div>
            <p className="font-bold text-lg">Thanks for your vote!</p>
            <p className="text-sm opacity-90">Your support helps us prioritize ideas</p>
          </div>
        </div>
      )}
    
      <div className="bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
        <div className="flex justify-between items-center p-4 border-b">
          <button 
            className="p-2 rounded-full hover:bg-slate-100 flex items-center gap-2 text-slate-500"
            onClick={onBack}
          >
            <X size={20} />
            <span>Close</span>
          </button>
          
          {canEdit && !editMode && (
            <div className="flex gap-2">
              <button
                className="px-3 py-1 bg-credex-green-100 hover:bg-credex-green-200 text-credex-green-600 rounded flex items-center gap-1"
                onClick={startEditing}
              >
                <Edit size={16} />
                <span>Edit</span>
              </button>
              <button
                className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded flex items-center gap-1"
                onClick={() => onDeleteIdea(idea.id)}
              >
                <Trash2 size={16} />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
        
        {editMode ? (
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Edit Idea</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-credex-green-500 focus:border-credex-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={editedDescription}
                  onChange={(e) => setEditedDescription(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-credex-green-500 focus:border-credex-green-500"
                  rows={6}
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button 
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50" 
                  onClick={() => setEditMode(false)}
                >
                  Cancel
                </button>
                <button 
                  className="px-4 py-2 bg-credex-green-500 text-white rounded-lg hover:bg-credex-green-600" 
                  onClick={handleSaveEdit}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="p-6">
              {/* Status Tags Section */}
              <div className="flex flex-wrap gap-2 mb-4 items-center">
                <span className={`px-3 py-1.5 rounded-full text-xs font-medium uppercase ${getStatusColor(idea.status)}`}>
                  {idea.status.replace(/-/g, ' ')}
                </span>
                {!idea.isPublic && (
                  <span className="px-3 py-1.5 rounded-full text-xs font-medium uppercase bg-slate-100 text-slate-700">
                    Private
                  </span>
                )}
                {idea.isPinned && (
                  <span className="px-3 py-1.5 rounded-full text-xs font-medium uppercase bg-credex-gold-100 text-credex-gold-800">
                    Pinned
                  </span>
                )}
                
                {/* Visibility toggle button for admins */}
                {user?.role === 'admin' && (
                  <button 
                    onClick={() => setShowVisibilityDialog(true)}
                    className={`ml-auto px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
                      idea.isPublic 
                        ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {idea.isPublic ? (
                      <>
                        <Globe size={14} />
                        <span>Public</span>
                      </>
                    ) : (
                      <>
                        <Lock size={14} />
                        <span>Private</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              
              {/* Title Section */}
              <h1 className="text-2xl font-bold mb-4">{idea.title}</h1>
              
              {/* Author Info Section */}
              <div className="flex items-center p-4 bg-slate-50 rounded-lg mb-6">
                <div className="bg-credex-green-100 text-credex-green-600 h-10 w-10 rounded-full flex items-center justify-center mr-3">
                  <UserIcon size={20} />
                </div>
                <div>
                  <div className="font-medium">{idea.authorName}</div>
                  <div className="text-xs text-slate-500">Posted on {formatDate(idea.createdAt)}</div>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-200 ${
                    idea.votes.length > 0 
                      ? 'bg-credex-green-100 text-credex-green-700' 
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    <ThumbsUp 
                      size={16} 
                      className={`${idea.votes.length > 0 ? 'fill-credex-green-200 text-credex-green-600' : 'text-slate-500'} 
                        ${user && idea.votes.includes(user.id) ? 'animate-pulse' : ''}`} 
                    />
                    <span className={`text-sm font-medium ${idea.votes.length > 10 ? 'font-bold' : ''}`}>
                      {idea.votes.length} {idea.votes.length === 1 ? 'vote' : 'votes'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Description Section */}
              <div className="prose prose-slate max-w-none bg-white p-5 rounded-lg border border-slate-100 mb-6">
                <h3 className="text-lg font-medium text-slate-800 mb-3">Description</h3>
                <p className="whitespace-pre-wrap text-slate-700 leading-relaxed">{idea.description}</p>
              </div>
              
              {/* Admin Status Management Section */}
              {user?.role === 'admin' && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
                  <h3 className="text-lg font-medium text-slate-800 mb-3 flex items-center gap-2">
                    <span className="bg-credex-green-100 text-credex-green-600 p-1 rounded">
                      <Edit size={18} />
                    </span>
                    Admin Status Management
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Update Status</label>
                      <div className="flex items-end gap-3">
                        <div className="flex-grow">
                          <select
                            value={statusToUpdate}
                            onChange={(e) => setStatusToUpdate(e.target.value as IdeaStatus)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-credex-green-500 focus:border-credex-green-500 bg-white"
                          >
                            <option value="needs-review">Needs Review</option>
                            <option value="under-consideration">Under Consideration</option>
                            <option value="planned">Planned</option>
                            <option value="in-development">In Development</option>
                            <option value="completed">Completed</option>
                            <option value="wont-implement">Won't Implement</option>
                          </select>
                        </div>
                        <button 
                          onClick={() => {
                            setStatusUpdateLoading(true);
                            // Small timeout to simulate processing
                            setTimeout(() => {
                              onUpdateStatus(idea.id, statusToUpdate);
                              setStatusUpdateLoading(false);
                              setShowStatusUpdateSuccess(true);
                              setTimeout(() => setShowStatusUpdateSuccess(false), 3000);
                            }, 500);
                          }}
                          disabled={statusUpdateLoading}
                          className={`px-4 py-2 bg-credex-green-500 text-white rounded-lg hover:bg-credex-green-600 transition-colors flex items-center gap-2 shadow-sm ${
                            statusUpdateLoading ? 'opacity-75 cursor-not-allowed' : ''
                          }`}
                        >
                          {statusUpdateLoading ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Processing...
                            </>
                          ) : (
                            'Confirm Change'
                          )}
                        </button>
                      </div>
                    </div>
                    
                    {showStatusUpdateSuccess && (
                      <div className="bg-credex-green-100 text-credex-green-700 px-4 py-2 rounded-lg flex items-center gap-2 animate-fade-in">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <div>
                          <span className="font-medium">Status updated successfully!</span>
                          <p className="text-sm">
                            The idea status was changed to <span className="font-semibold">{statusToUpdate.replace(/-/g, ' ')}</span>.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Actions Section */}
              <div className="flex gap-3">
                <div className="relative group">
                  <button 
                    className={`px-4 py-2.5 rounded-lg border flex items-center gap-2 shadow-sm transition-all ${
                      user && idea.votes.includes(user.id)
                        ? 'bg-credex-green-500 text-white border-credex-green-600 hover:bg-credex-green-600 scale-105 transform'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                    onClick={handleVote}
                    disabled={!user}
                    aria-label={user && idea.votes.includes(user.id) ? "Remove your vote" : "Vote for this idea"}
                  >
                    <div className={`transition-transform ${user && idea.votes.includes(user.id) ? 'animate-pulse' : ''}`}>
                      <ThumbsUp 
                        size={22} 
                        className={`transition-all duration-300 ${
                          user && idea.votes.includes(user.id) 
                            ? 'fill-white stroke-[2.5] transform scale-110' 
                            : 'stroke-2 hover:scale-110'
                        }`} 
                      />
                    </div>
                    <span className={`font-medium ${user && idea.votes.includes(user.id) ? 'ml-1 font-bold' : ''}`}>
                      {user && idea.votes.includes(user.id) ? 'Upvoted!' : 'Upvote'}
                    </span>
                  </button>
                  
                  {/* Tooltip */}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                    {user && idea.votes.includes(user.id) 
                      ? 'Click to remove your vote' 
                      : user 
                        ? 'Click to support this idea' 
                        : 'Sign in to vote for ideas'
                    }
                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-800"></div>
                  </div>
                </div>
                
                {canEdit && (
                  <button
                    className="px-4 py-2.5 rounded-lg border border-credex-green-200 bg-credex-green-50 text-credex-green-600 hover:bg-credex-green-100 flex items-center gap-2 shadow-sm"
                    onClick={startEditing}
                  >
                    <Edit size={18} />
                    <span className="font-medium">Edit Idea</span>
                  </button>
                )}
              </div>
            </div>
            
            <div className="border-t border-slate-200 bg-slate-50 p-6">
              {/* Comments Header */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MessageSquare size={18} className="text-credex-green-600" />
                  <span>Comments</span>
                </h3>
                <div className="text-sm text-slate-500">
                  {idea.comments.length} {idea.comments.length === 1 ? 'comment' : 'comments'}
                </div>
              </div>
              
              {/* Comment Form */}
              {user ? (
                <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-slate-200">
                  <h4 className="text-sm font-medium text-slate-700 mb-2">Add your comment</h4>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 mb-3 focus:ring-2 focus:ring-credex-green-500 focus:border-credex-green-500"
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <button 
                      className="px-4 py-2 bg-credex-green-500 text-white rounded-lg hover:bg-credex-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                      onClick={handleSubmitComment}
                      disabled={!newComment.trim()}
                    >
                      <Send size={16} />
                      <span>Submit</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mb-6 p-4 bg-blue-50 text-blue-700 rounded-lg border border-blue-100 flex items-center gap-3">
                  <AlertCircle size={20} />
                  <p>Sign in to comment on this idea</p>
                </div>
              )}
              
              {/* Comments List */}
              {idea.comments.length > 0 ? (
                <div className="space-y-4">
                  {idea.comments.map((comment) => (
                    <div key={comment.id} className="bg-white rounded-lg shadow-sm p-4 border border-slate-200 hover:border-slate-300 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="bg-credex-green-100 text-credex-green-600 h-10 w-10 rounded-full flex items-center justify-center">
                            <UserIcon size={20} />
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">{comment.authorName}</div>
                            <div className="text-xs text-slate-500">{formatDate(comment.createdAt)}</div>
                          </div>
                        </div>
                        {/* Only show delete button for comment author (not admin) */}
                        {user && user.id === comment.authorId && (
                          <button 
                            className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-full transition-colors"
                            onClick={() => handleDeleteComment(comment.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      <div className="pl-12">
                        <p className="whitespace-pre-wrap text-slate-700 leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center justify-center text-slate-500 bg-white rounded-lg border border-slate-200">
                  <AlertCircle size={24} className="mb-2" />
                  <p>No comments yet. Be the first to comment!</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
