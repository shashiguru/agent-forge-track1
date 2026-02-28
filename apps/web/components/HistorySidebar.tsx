'use client';

import { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { GeneratedPost } from '@/lib/insforge';
import { fetchHistory } from '@/lib/api';

interface HistorySidebarProps {
  onSelect: (post: GeneratedPost) => void;
  selectedId?: string;
}

export interface HistorySidebarRef {
  refresh: () => Promise<void>;
}

export const HistorySidebar = forwardRef<HistorySidebarRef, HistorySidebarProps>(
  function HistorySidebar({ onSelect, selectedId }, ref) {
  const [posts, setPosts] = useState<GeneratedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useImperativeHandle(ref, () => ({
    refresh: loadHistory
  }));

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const history = await fetchHistory();
      setPosts(history);
    } catch (err) {
      setError('Failed to load');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex-shrink-0">
        <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          History
        </h2>
        <p className="text-xs text-gray-500 mt-1">Click to view your creations</p>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3">
        {loading && (
          <div className="flex flex-col items-center justify-center py-8">
            <svg className="animate-spin h-6 w-6 text-[#0077b5]" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-xs text-gray-400 mt-2">Loading...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-6">
            <p className="text-xs text-red-500 mb-2">{error}</p>
            <button
              onClick={loadHistory}
              className="text-xs text-[#0077b5] hover:underline"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="text-center py-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-xs text-gray-500 font-medium">No history yet</p>
            <p className="text-[10px] text-gray-400 mt-1">Your generated posts will appear here</p>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <div className="space-y-2">
            {posts.map((post) => {
              const isSelected = selectedId === post.id;
              return (
                <button
                  key={post.id}
                  onClick={() => onSelect(post)}
                  className={`w-full text-left p-2.5 rounded-xl transition-all ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#0077b5]/10 to-[#00a0dc]/10 border-2 border-[#0077b5]/30 shadow-sm'
                      : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {post.image_url ? (
                      <img
                        src={post.image_url}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 flex-shrink-0 flex items-center justify-center">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium truncate ${isSelected ? 'text-[#0077b5]' : 'text-gray-900'}`}>
                        {post.topic}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                          post.tone === 'Professional' ? 'bg-blue-100 text-blue-700' :
                          post.tone === 'Bold' ? 'bg-red-100 text-red-700' :
                          post.tone === 'Friendly' ? 'bg-green-100 text-green-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {post.tone}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {post.created_at ? new Date(post.created_at).toLocaleDateString() : 'Just now'}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-[#0077b5] flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {posts.length > 0 && (
        <div className="p-3 border-t border-gray-100">
          <p className="text-[10px] text-gray-400 text-center">
            {posts.length} {posts.length === 1 ? 'post' : 'posts'} generated
          </p>
        </div>
      )}
    </div>
  );
});
