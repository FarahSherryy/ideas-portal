import React from 'react';
import { ViewType } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Home, Lightbulb, Heart, Pin, BarChart3, Lock } from 'lucide-react';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  ideasCount: {
    all: number;
    myIdeas: number;
    myVotes: number;
    pinned: number;
    private?: number;
  };
  onNewIdeaClick?: () => void;
  user?: any;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, ideasCount, onNewIdeaClick, user: userProp }) => {
  const { user: authUser } = useAuth();
  const user = userProp || authUser;

  const menuItems = [
    {
      id: 'all' as ViewType,
      label: 'All Ideas',
      icon: Home,
      count: ideasCount.all
    },
    {
      id: 'my-ideas' as ViewType,
      label: 'My Ideas',
      icon: Lightbulb,
      count: ideasCount.myIdeas
    },
    {
      id: 'my-votes' as ViewType,
      label: 'My Votes',
      icon: Heart,
      count: ideasCount.myVotes
    },
    {
      id: 'pinned' as ViewType,
      label: 'Pinned Ideas',
      icon: Pin,
      count: ideasCount.pinned
    }
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen sticky top-16">
      <div className="p-4">
        {onNewIdeaClick && (
          <button
            onClick={onNewIdeaClick}
            className="w-full bg-[#2D5A27] text-white rounded-lg py-2.5 mb-4 hover:bg-[#234921] transition-colors"
          >
            New Idea
          </button>
        )}
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </button>
            );
          })}

          {user?.role === 'admin' && (
            <>
              <div className="border-t border-slate-200 my-4"></div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
                Admin Tools
              </div>
              <button
                onClick={() => setActiveView('review-queue')}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-colors ${
                  activeView === 'review-queue'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Lightbulb className="h-5 w-5" />
                  <span className="font-medium">Review Queue</span>
                </div>
              </button>
              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                <BarChart3 className="h-5 w-5" />
                <span className="font-medium">Analytics</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </aside>
  );
};