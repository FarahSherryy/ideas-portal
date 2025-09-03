import React from 'react';
import { Idea } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { ThumbsUp, MessageCircle, Calendar, User, Pin, Eye } from 'lucide-react';

interface IdeaCardProps {
  idea: Idea;
  onClick: () => void;
  onVote: (ideaId: string) => void;
}

const statusConfig = {
  'needs-review': { label: 'Needs Review', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  'under-consideration': { label: 'Under Consideration', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  'planned': { label: 'Planned', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  'in-development': { label: 'In Development', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  'completed': { label: 'Completed', color: 'bg-green-100 text-green-800 border-green-200' },
  'wont-implement': { label: "Won't Implement", color: 'bg-red-100 text-red-800 border-red-200' }
};

export const IdeaCard: React.FC<IdeaCardProps> = ({ idea, onClick, onVote }) => {
  const { user } = useAuth();
  const hasVoted = user ? idea.votes.includes(user.id) : false;

  const [animateVote, setAnimateVote] = React.useState(false);

  const handleVote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (user) {
      // If user is adding a vote (not already voted)
      if (!hasVoted) {
        setAnimateVote(true);
        setTimeout(() => setAnimateVote(false), 1000);
      }
      onVote(idea.id);
    }
  };

  const truncateDescription = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const statusStyle = statusConfig[idea.status];

  return (
    <div
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-lg p-6 hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group relative"
    >
      {/* Vote Indicator Animation */}
      {animateVote && (
        <div className="absolute top-0 right-0 -mt-2 -mr-2">
          <div className="flex items-center justify-center w-8 h-8 bg-credex-green-500 text-white rounded-full shadow-lg animate-fade-in">
            <ThumbsUp size={16} className="fill-white" />
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {idea.isPinned && (
            <Pin className="h-4 w-4 text-amber-500" />
          )}
          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${statusStyle.color}`}>
            {statusStyle.label}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-slate-500">
            <MessageCircle className="h-4 w-4" />
            <span className="text-sm">{idea.comments?.length || 0}</span>
          </div>
          <div className="relative group/tooltip">
            <button
              onClick={handleVote}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all duration-300 ${
                hasVoted
                  ? 'bg-credex-green-100 border-credex-green-500 text-credex-green-700 shadow-sm transform scale-105'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-credex-green-50 hover:border-credex-green-300'
              } ${animateVote ? 'animate-heart-beat' : ''}`}
              aria-label={hasVoted ? "Remove your vote" : "Vote for this idea"}
            >
              <ThumbsUp 
                className={`transition-all duration-300 ${
                  hasVoted 
                    ? 'h-5 w-5 fill-credex-green-500 text-credex-green-700 animate-pulse' 
                    : 'h-4 w-4 hover:scale-125'
                } ${animateVote ? 'animate-bounce-once text-credex-green-600' : ''}`} 
              />
              <span className={`font-medium transition-all ${hasVoted ? 'text-credex-green-700' : ''} ${
                animateVote ? 'animate-bounce-once' : ''
              }`}>
                {idea.votes.length}
              </span>
            </button>
            
            {/* Tooltip that shows on hover */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              {hasVoted ? 'Remove vote' : 'Support this idea'}
              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-800"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-slate-900 mb-2 group-hover:text-emerald-700 transition-colors">
        {idea.title}
      </h3>

      {/* Description */}
      <p className="text-slate-600 text-sm mb-4 leading-relaxed">
        {truncateDescription(idea.description)}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <User className="h-3 w-3" />
            <span>{idea.authorName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        {!idea.isPublic && (
          <div className="flex items-center gap-1 text-amber-600">
            <Eye className="h-3 w-3" />
            <span>Private</span>
          </div>
        )}
      </div>
    </div>
  );
};