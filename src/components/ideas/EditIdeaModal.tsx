import React, { useState, useEffect } from 'react';
import { X, Edit2 } from 'lucide-react';
import { Idea } from '../../types';

interface EditIdeaModalProps {
  idea: Idea | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (ideaId: string, title: string, description: string) => void;
}

export const EditIdeaModal: React.FC<EditIdeaModalProps> = ({ idea, isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (idea) {
      setTitle(idea.title);
      setDescription(idea.description);
    }
  }, [idea]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea || !title.trim() || !description.trim()) return;

    setIsSubmitting(true);
    onSubmit(idea.id, title.trim(), description.trim());
    setIsSubmitting(false);
    onClose();
  };

  if (!isOpen || !idea) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#e5edda] rounded-full flex items-center justify-center">
              <Edit2 className="h-5 w-5 text-[#2D5A27]" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900">Edit Idea</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            <div>
              <label htmlFor="edit-idea-title" className="block text-sm font-medium text-slate-700 mb-2">
                Idea Title
              </label>
              <input
                id="edit-idea-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#2D5A27] focus:border-[#2D5A27] transition-colors"
                placeholder="Give your idea a clear, descriptive title"
                required
              />
            </div>

            <div>
              <label htmlFor="edit-idea-description" className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <textarea
                id="edit-idea-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={8}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#2D5A27] focus:border-[#2D5A27] transition-colors resize-none"
                placeholder="Describe your idea in detail. What problem does it solve? How would it work? What benefits would it provide?"
                required
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !description.trim() || isSubmitting}
              className="px-6 py-2 bg-[#2D5A27] hover:bg-[#234921] text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Edit2 className="h-4 w-4" />
              )}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
