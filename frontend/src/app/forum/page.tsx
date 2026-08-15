'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  MessageSquare, 
  ThumbsUp, 
  Plus, 
  Search, 
  Clock, 
  Sparkles, 
  AlertCircle,
  Tag
} from 'lucide-react';
import PageTransition from '../../components/PageTransition';

interface ForumPost {
  id: string;
  title: string;
  author: string;
  avatar: string;
  category: 'general' | 'interview-prep' | 'resume-tips' | 'coding-help';
  upvotes: number;
  commentsCount: number;
  timeAgo: string;
  snippet: string;
}

const INITIAL_POSTS: ForumPost[] = [
  {
    id: 'p1',
    title: 'How I cleared Google SDE L4 interview with 3 months of preparation',
    author: 'Rishi Ojha',
    avatar: '👨‍💻',
    category: 'interview-prep',
    upvotes: 42,
    commentsCount: 15,
    timeAgo: '2 hours ago',
    snippet: 'Focused heavily on graph traversals, adjacency list implementations, and system design mock interview loops. Here is my daily schedule...'
  },
  {
    id: 'p2',
    title: 'Top 5 ATS resume changes that doubled my response rate',
    author: 'Sarah Jenkins',
    avatar: '👩‍💻',
    category: 'resume-tips',
    upvotes: 38,
    commentsCount: 9,
    timeAgo: '4 hours ago',
    snippet: 'Removed over-complicated visual templates and multi-column designs. Replaced with single-column clean tables and added dynamic impact action verbs...'
  },
  {
    id: 'p3',
    title: 'Which dynamic programming patterns are most common in Amazon OA?',
    author: 'Arman Khan',
    avatar: '👨‍💻',
    category: 'coding-help',
    upvotes: 29,
    commentsCount: 18,
    timeAgo: '1 day ago',
    snippet: 'Knapsack variations, longest common subsequence, and matrix grid path problems make up nearly 70% of the online assessment questions...'
  },
  {
    id: 'p4',
    title: 'Placement drives scheduled for September 2026: General Discussion Thread',
    author: 'Priya Sharma',
    avatar: '👩‍💼',
    category: 'general',
    upvotes: 15,
    commentsCount: 22,
    timeAgo: '2 days ago',
    snippet: 'Microsoft, TCS, and Accenture are planning major campus recruitment calendars. Post your queries, study milestones, and tips below...'
  }
];

export default function ForumPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<ForumPost[]>(INITIAL_POSTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'general' | 'interview-prep' | 'resume-tips' | 'coding-help'>('all');
  
  // New thread modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'general' | 'interview-prep' | 'resume-tips' | 'coding-help'>('general');
  const [newContent, setNewContent] = useState('');
  
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      setCurrentTime(`${dateStr} | ${timeStr}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleUpvote = (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, upvotes: p.upvotes + 1 };
      }
      return p;
    }));
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newPost: ForumPost = {
      id: `p-${Date.now()}`,
      title: newTitle.trim(),
      author: 'You (Student)',
      avatar: '🎓',
      category: newCategory,
      upvotes: 1,
      commentsCount: 0,
      timeAgo: 'Just now',
      snippet: newContent.trim().substring(0, 150) + (newContent.length > 150 ? '...' : '')
    };

    setPosts(prev => [newPost, ...prev]);
    setNewTitle('');
    setNewContent('');
    setShowAddModal(false);
  };

  const filteredPosts = posts.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.snippet.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      {/* Sticky isolated Back Header */}
      <header className="bg-slate-950 border-b border-slate-850 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shrink-0">
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-all bg-slate-900 border border-slate-805 px-3 py-1.5 rounded-xl cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sahi Hai Placement Suite</span>
      </header>

      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageTransition>
          <main className="flex-1 space-y-6 flex flex-col justify-between pb-12">
            
            {/* Sub Header Title Panel */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight">
                  COMMUNITY FORUM | SDE Discussions
                </h1>
                <p className="text-[10px] sm:text-xs font-bold text-slate-505 flex items-center gap-1.5 uppercase">
                  <Clock className="h-3.5 w-3.5" />
                  {currentTime || 'LOADING DATE & TIME...'}
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow cursor-pointer active:scale-95 flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Create Thread
              </button>
            </div>

            {/* Filter Search Input Panel */}
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-xl">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search forum topics, keywords, or authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-955 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-xs transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Category selection tabs */}
            <div className="grid grid-cols-5 gap-2.5">
              {(['all', 'general', 'interview-prep', 'resume-tips', 'coding-help'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`py-2 px-1 rounded-xl border text-[9px] font-bold transition-all cursor-pointer uppercase tracking-wider ${
                    selectedCategory === cat
                      ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400'
                      : 'bg-slate-955 border-slate-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat === 'all' ? 'All Feed' : cat === 'general' ? 'General' : cat === 'interview-prep' ? 'Interviews' : cat === 'resume-tips' ? 'Resumes' : 'Coding'}
                </button>
              ))}
            </div>

            {/* Forum Threads Feed List */}
            <div className="space-y-4 pt-2">
              {filteredPosts.map((post) => (
                <div key={post.id} className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl space-y-3.5 hover:border-indigo-500/20 transition-all shadow-md text-left relative group">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500">{post.avatar} {post.author}</span>
                        <span className="text-[9px] text-slate-600">• {post.timeAgo}</span>
                        <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[8px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full">
                          {post.category}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-200 leading-snug group-hover:text-white transition-colors">
                        {post.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-slate-405 leading-relaxed">
                    {post.snippet}
                  </p>

                  <div className="flex items-center gap-5 border-t border-slate-850/50 pt-3">
                    <button
                      onClick={(e) => handleUpvote(post.id, e)}
                      className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-400 transition-all cursor-pointer"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>{post.upvotes} Upvotes</span>
                    </button>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>{post.commentsCount} Comments</span>
                    </div>
                  </div>
                </div>
              ))}

              {filteredPosts.length === 0 && (
                <div className="text-center py-16 bg-slate-900/40 border border-slate-850 rounded-2xl text-xs text-slate-500">
                  No discussions found matching your search. Be the first to create one!
                </div>
              )}
            </div>

            {/* Create Thread Modal */}
            {showAddModal && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-3xl p-6 text-left space-y-4 shadow-2xl animate-fade-in relative overflow-hidden">
                  <div className="absolute -inset-px bg-gradient-to-tr from-indigo-500/5 to-transparent pointer-events-none rounded-3xl" />
                  
                  <h3 className="text-sm font-black text-slate-200 uppercase tracking-widest flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                    Create New Thread
                  </h3>

                  <form onSubmit={handleCreatePost} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Thread Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Tips on clearing Meta interview round"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-955 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-sans">Category</label>
                      <select
                        value={newCategory}
                        onChange={(e: any) => setNewCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-955 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-400 text-xs"
                      >
                        <option value="general">General Discussions</option>
                        <option value="interview-prep">Interview Preps</option>
                        <option value="resume-tips">Resume Scoring</option>
                        <option value="coding-help">Coding Arena Questions</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Description Content</label>
                      <textarea
                        rows={4}
                        placeholder="Detail your questions, lessons, or findings..."
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-955 border border-slate-850 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-100 text-xs resize-none"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddModal(false)}
                        className="flex-1 py-2.5 bg-slate-955 border border-slate-850 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-400 transition-all cursor-pointer text-center"
                      >
                        Discard
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-550 rounded-xl text-xs font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer text-center"
                      >
                        Publish Thread
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Empty footer banner */}
            <div className="bg-slate-955 p-4 border border-slate-850 rounded-xl space-y-1.5 text-[10px] text-slate-500 leading-relaxed mt-12">
              <div className="font-semibold text-slate-350 flex items-center gap-1.5 uppercase">
                <AlertCircle className="h-3.5 w-3.5 text-indigo-400" />
                Forum guidelines:
              </div>
              <div>• Avoid spamming interview questions directly from active coding assessments.</div>
              <div>• Be respectful of candidate reviews and company feedback contributions.</div>
            </div>

          </main>
        </PageTransition>
      </div>
    </div>
  );
}
