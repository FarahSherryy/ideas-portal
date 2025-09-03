import React from 'react';
import { Idea } from '../../types';
import { MessageCircle, User, Calendar } from 'lucide-react';

interface ReviewQueueCardProps {
  idea: Idea;
  onApprove: (ideaId: string) => void;
  onReject: (ideaId: string) => void;
  onClick: () => void;
}

export const ReviewQueueCard: React.FC<ReviewQueueCardProps> = ({ 
  idea, 
  onApprove,
  onReject,
  onClick
}) => {
  const truncateDescription = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const handleApprove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onApprove(idea.id);
  };

  const handleReject = (e: React.MouseEvent) => {
    e.stopPropagation();
    onReject(idea.id);
  };

  return (
    <div
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-lg p-6 hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group"
    >
      {/* Header with submission date and status */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-medium border bg-amber-100 text-amber-800 border-amber-200">
            Pending Review
          </span>
        </div>
        <div className="flex items-center gap-1 text-slate-500">
          <MessageCircle className="h-4 w-4" />
          <span className="text-sm">{idea.comments?.length || 0}</span>
        </div>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-slate-900 mb-2 group-hover:text-[#2D5A27] transition-colors">
        {idea.title}
      </h3>

      {/* Description */}
      <p className="text-slate-600 text-sm mb-4 leading-relaxed">
        {truncateDescription(idea.description)}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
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
      </div>

      {/* Action buttons */}
      <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
        <button
          onClick={handleReject}
          className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
        >
          Reject
        </button>
        <button
          onClick={handleApprove}
          className="px-3 py-1.5 bg-[#2D5A27] text-white rounded-lg text-sm hover:bg-[#234921]"
        >
          Approve & Publish
        </button>
      </div>
    </div>
  );
};
