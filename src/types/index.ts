export interface User {
  id: string;
  email: string;
  name: string;
  role: 'client' | 'admin';
  joinedAt: Date;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  status: 'needs-review' | 'under-consideration' | 'planned' | 'in-development' | 'completed' | 'wont-implement';
  authorId: string;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
  votes: string[]; // Array of user IDs who voted
  isPublic: boolean;
  isPinned: boolean;
  comments: Comment[];
}

export interface Comment {
  id: string;
  ideaId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: Date;
  parentId?: string; // For threaded comments
  replies?: Comment[];
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  inviteUser: (email: string, name: string, role: 'client' | 'admin') => Promise<boolean>;
  getAllUsers: () => User[];
}

export type IdeaStatus = 'needs-review' | 'under-consideration' | 'planned' | 'in-development' | 'completed' | 'wont-implement';

export type SortOption = 'recent' | 'trending' | 'popular' | 'updated';

export type ViewType = 'all' | 'my-ideas' | 'my-votes' | 'pinned' | 'review-queue';