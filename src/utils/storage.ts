import { User, Idea, Comment } from '../types';

const STORAGE_KEYS = {
  USERS: 'ideas-portal-users',
  IDEAS: 'ideas-portal-ideas',
  CURRENT_USER: 'ideas-portal-current-user',
  VOTES: 'ideas-portal-votes'
};

// Demo users
const demoUsers: User[] = [
  {
    id: 'admin-1',
    email: 'admin@credex.com',
    name: 'Admin User',
    role: 'admin',
    joinedAt: new Date('2024-01-01')
  },
  {
    id: 'client-1',
    email: 'client@example.com',
    name: 'Jessica Dickinson',
    role: 'client',
    joinedAt: new Date('2024-06-01')
  },
  {
    id: 'client-2',
    email: 'demo@example.com',
    name: 'Demo Client',
    role: 'client',
    joinedAt: new Date('2024-07-01')
  },
  {
    id: 'client-3',
    email: 'tester@example.com',
    name: 'Test User',
    role: 'client',
    joinedAt: new Date('2024-08-15')
  }
];

// Demo ideas with comments
const demoIdeas: Idea[] = [
  {
    id: 'idea-1',
    title: 'Welcome Credex Customers!',
    description: 'Our Credex team is constantly striving to improve Unity to better serve our users. We would love to hear your thoughts on how we can enhance the user experience. Please share your innovative ideas and suggestions. Key Areas to Consider: Feature Improvements, User Interface Enhancements, Workflow Optimizations, Integration Capabilities.',
    status: 'needs-review',
    authorId: 'admin-1',
    authorName: 'Admin User',
    createdAt: new Date('2024-12-01'),
    updatedAt: new Date('2024-12-01'),
    votes: [],
    isPublic: true,
    isPinned: true,
    comments: []
  },
  {
    id: 'idea-2',
    title: 'Image file sending and receiving through Text messaging',
    description: 'Having the capabilities to send and receive an image file through credex text messaging. Mass texting and individual texting both.',
    status: 'under-consideration',
    authorId: 'client-1',
    authorName: 'Jessica Dickinson',
    createdAt: new Date('2024-10-15'),
    updatedAt: new Date('2024-10-15'),
    votes: ['client-2', 'admin-1', 'client-1'],
    isPublic: true,
    isPinned: false,
    comments: [
      {
        id: 'comment-1',
        ideaId: 'idea-2',
        authorId: 'admin-1',
        authorName: 'Admin User',
        content: 'This is a great suggestion! We\'re looking into MMS capabilities for our messaging platform.',
        createdAt: new Date('2024-10-16'),
        replies: []
      }
    ]
  },
  {
    id: 'idea-3',
    title: 'Test Calc Idea',
    description: 'Instead of having a test calc save as a print screen in the documents, create a button where you can automatically return to that saved test calc at a later time and continue from there eliminating having to put all the calculation figures in all over.',
    status: 'needs-review',
    authorId: 'client-1',
    authorName: 'Jessica Dickinson',
    createdAt: new Date('2024-10-10'),
    updatedAt: new Date('2024-10-10'),
    votes: ['client-2', 'admin-1'],
    isPublic: true,
    isPinned: false,
    comments: []
  },
  {
    id: 'idea-4',
    title: 'Notify Customers of Software update',
    description: 'Send out an email to all of your customers of any changes you have made to software updates such as bug fixes or improvements.',
    status: 'planned',
    authorId: 'client-1',
    authorName: 'Jessica Dickinson',
    createdAt: new Date('2024-09-20'),
    updatedAt: new Date('2024-11-15'),
    votes: ['client-2', 'admin-1', 'client-1'],
    isPublic: true,
    isPinned: false,
    comments: []
  },
  {
    id: 'idea-5',
    title: 'Mass Text Messages to All Customers that have opted in',
    description: 'Having the capability to send out Mass Text messages to every customer that has opted in. Same scenario as everyone, not just customers with availability in the system based on credit limit vs payoff.',
    status: 'under-consideration',
    authorId: 'client-1',
    authorName: 'Jessica Dickinson',
    createdAt: new Date('2024-02-15'),
    updatedAt: new Date('2024-02-15'),
    votes: ['client-2'],
    isPublic: true,
    isPinned: false,
    comments: []
  },
  {
    id: 'idea-6',
    title: 'Solicitation File Extraction',
    description: 'File extractions are limited to 1 per day. Having the capabilities to do more than 1 per day.',
    status: 'needs-review',
    authorId: 'client-1',
    authorName: 'Jessica Dickinson',
    createdAt: new Date('2024-05-10'),
    updatedAt: new Date('2024-05-10'),
    votes: ['client-2'],
    isPublic: true,
    isPinned: false,
    comments: []
  },
  {
    id: 'idea-7',
    title: 'Quick Access Dashboard',
    description: 'Create a dashboard that allows users to quickly access their most frequently used features and recent activities.',
    status: 'needs-review',
    authorId: 'client-3',
    authorName: 'Test User',
    createdAt: new Date('2024-08-25'),
    updatedAt: new Date('2024-08-25'),
    votes: [],
    isPublic: false,
    isPinned: false,
    comments: []
  }
];

export const StorageService = {
  // Initialize demo data
  init() {
    // Check if data exists, otherwise initialize with demo data
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(demoUsers));
    }
    if (!localStorage.getItem(STORAGE_KEYS.IDEAS)) {
      localStorage.setItem(STORAGE_KEYS.IDEAS, JSON.stringify(demoIdeas));
    }
  },
  
  // Reset all data to initial demo data
  resetData() {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(demoUsers));
    localStorage.setItem(STORAGE_KEYS.IDEAS, JSON.stringify(demoIdeas));
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  // User management
  getUsers(): User[] {
    const users = localStorage.getItem(STORAGE_KEYS.USERS);
    const parsedUsers = users ? JSON.parse(users) : [];
    
    // Convert joinedAt strings to Date objects
    return parsedUsers.map((user: any) => ({
      ...user,
      joinedAt: new Date(user.joinedAt)
    }));
  },
  
  // Debug function to check current users
  debugUsers(): void {
    console.log('Debug users:', this.getUsers());
  },

  addUser(user: User): void {
    const users = this.getUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },
  
  deleteUser(userId: string): void {
    const users = this.getUsers();
    const filteredUsers = users.filter(user => user.id !== userId);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filteredUsers));
    
    // If the deleted user is the current user, log them out
    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === userId) {
      this.setCurrentUser(null);
    }
  },

  getCurrentUser(): User | null {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  },

  setCurrentUser(user: User | null): void {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  // Idea management
  getIdeas(): Idea[] {
    const ideas = localStorage.getItem(STORAGE_KEYS.IDEAS);
    return ideas ? JSON.parse(ideas).map((idea: any) => ({
      ...idea,
      createdAt: new Date(idea.createdAt),
      updatedAt: new Date(idea.updatedAt),
      comments: idea.comments?.map((comment: any) => ({
        ...comment,
        createdAt: new Date(comment.createdAt)
      })) || []
    })) : [];
  },

  addIdea(idea: Idea): void {
    const ideas = this.getIdeas();
    ideas.push(idea);
    localStorage.setItem(STORAGE_KEYS.IDEAS, JSON.stringify(ideas));
  },

  updateIdea(updatedIdea: Idea): void {
    const ideas = this.getIdeas();
    const index = ideas.findIndex(idea => idea.id === updatedIdea.id);
    if (index !== -1) {
      ideas[index] = updatedIdea;
      localStorage.setItem(STORAGE_KEYS.IDEAS, JSON.stringify(ideas));
    }
  },
  
  updateIdeaContent(ideaId: string, title: string, description: string): void {
    const ideas = this.getIdeas();
    const index = ideas.findIndex(idea => idea.id === ideaId);
    if (index !== -1) {
      ideas[index].title = title;
      ideas[index].description = description;
      ideas[index].updatedAt = new Date();
      localStorage.setItem(STORAGE_KEYS.IDEAS, JSON.stringify(ideas));
    }
  },
  
  updateComment(ideaId: string, commentId: string, content: string): void {
    const ideas = this.getIdeas();
    const idea = ideas.find(i => i.id === ideaId);
    if (idea && idea.comments) {
      const commentIndex = idea.comments.findIndex(c => c.id === commentId);
      if (commentIndex !== -1) {
        idea.comments[commentIndex].content = content;
        this.updateIdea(idea);
      }
    }
  },

  deleteIdea(ideaId: string): void {
    const ideas = this.getIdeas();
    const filteredIdeas = ideas.filter(idea => idea.id !== ideaId);
    localStorage.setItem(STORAGE_KEYS.IDEAS, JSON.stringify(filteredIdeas));
  },

  // Voting
  toggleVote(ideaId: string, userId: string): void {
    const ideas = this.getIdeas();
    const idea = ideas.find(i => i.id === ideaId);
    if (idea) {
      const hasVoted = idea.votes.includes(userId);
      if (hasVoted) {
        idea.votes = idea.votes.filter(id => id !== userId);
      } else {
        idea.votes.push(userId);
      }
      this.updateIdea(idea);
    }
  },

  // Comments
  addComment(comment: Comment): void {
    const ideas = this.getIdeas();
    const idea = ideas.find(i => i.id === comment.ideaId);
    if (idea) {
      if (!idea.comments) idea.comments = [];
      idea.comments.push(comment);
      this.updateIdea(idea);
    }
  }
};