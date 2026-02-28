'use client';

import { useState, useEffect, useCallback } from 'react';
import { Tone, GenerateRequest } from '@/lib/types';

const TONES: Tone[] = ['Professional', 'Bold', 'Friendly', 'Storytelling'];

interface IdeaItem {
  topic: string;
  tone: Tone;
  emoji: string;
}

interface GeneratorFormProps {
  onSubmit: (data: GenerateRequest) => void;
  isLoading: boolean;
  compact?: boolean;
}

export function GeneratorForm({ onSubmit, isLoading, compact }: GeneratorFormProps) {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState<Tone>('Professional');
  const [ideas, setIdeas] = useState<IdeaItem[]>([]);
  const [ideasLoading, setIdeasLoading] = useState(true);

  const fetchIdeas = useCallback(async () => {
    setIdeasLoading(true);
    try {
      const response = await fetch('/api/ideas');
      const data = await response.json();
      setIdeas(data.ideas || []);
    } catch (error) {
      console.error('Failed to fetch ideas:', error);
    } finally {
      setIdeasLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIdeas();
  }, [fetchIdeas]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onSubmit({ topic: topic.trim(), tone });
    }
  };

  const handleExampleClick = (example: IdeaItem) => {
    setTopic(example.topic);
    setTone(example.tone);
  };

  return (
    <div className="w-full space-y-4">
      <div className={`glass-card rounded-2xl transition-all duration-300 ${compact ? 'p-5' : 'p-6'}`}>
        {/* Header with LinkedIn branding */}
        <div className={`flex justify-between items-start ${compact ? 'mb-4' : 'mb-6'}`}>
          <div className="flex items-center gap-3">
            <div className={`rounded-lg bg-gradient-to-br from-[#0077b5] to-[#00a0dc] flex items-center justify-center ${compact ? 'w-8 h-8' : 'w-10 h-10'}`}>
              <svg className={compact ? 'w-5 h-5 text-white' : 'w-6 h-6 text-white'} fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
              </svg>
            </div>
            <h1 className={`font-bold gradient-text ${compact ? 'text-xl' : 'text-2xl'}`}>
              Launch Studio
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={compact ? 'space-y-3' : 'space-y-4'}>
          <div>
            <label htmlFor="topic" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Topic or Idea
            </label>
            <textarea
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="What do you want to post about?"
              className={`w-full px-3 py-2.5 rounded-xl border border-[rgba(0,119,181,0.2)] bg-white/50 focus:ring-2 focus:ring-[#0077b5] focus:border-transparent resize-none transition-all text-gray-900 placeholder:text-gray-400 text-sm ${compact ? 'h-20' : 'h-24'}`}
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="tone" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Tone
            </label>
            <select
              id="tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as Tone)}
              className="w-full px-3 py-2.5 rounded-xl border border-[rgba(0,119,181,0.2)] bg-white/50 focus:ring-2 focus:ring-[#0077b5] focus:border-transparent transition-all cursor-pointer text-sm"
              disabled={isLoading}
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading || !topic.trim()}
            className="w-full btn-primary text-white font-semibold py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 text-sm"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Generating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate
              </>
            )}
          </button>
        </form>
      </div>

      {/* Example Ideas */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            AI-Generated Ideas
          </h3>
          <button
            onClick={fetchIdeas}
            disabled={ideasLoading || isLoading}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 group"
            title="Get new ideas"
          >
            <svg 
              className={`w-4 h-4 text-gray-400 group-hover:text-[#0077b5] transition-colors ${ideasLoading ? 'animate-spin' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
        
        {ideasLoading ? (
          <div className="space-y-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="p-2.5 rounded-lg bg-gray-50 animate-pulse">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded bg-gray-200" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-gray-200 rounded w-full" />
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-2 bg-gray-200 rounded w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {ideas.map((example, i) => (
              <button
                key={i}
                onClick={() => handleExampleClick(example)}
                disabled={isLoading}
                className="w-full text-left p-2.5 rounded-lg bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-white border border-gray-100 hover:border-[#0077b5]/30 transition-all group disabled:opacity-50"
              >
                <div className="flex items-start gap-2">
                  <span className="text-base flex-shrink-0">{example.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 leading-relaxed line-clamp-2 group-hover:text-gray-900">
                      {example.topic}
                    </p>
                    <span className={`text-[10px] mt-0.5 inline-block px-1.5 py-0.5 rounded ${
                      example.tone === 'Professional' ? 'bg-blue-100 text-blue-600' :
                      example.tone === 'Bold' ? 'bg-red-100 text-red-600' :
                      example.tone === 'Friendly' ? 'bg-green-100 text-green-600' :
                      'bg-purple-100 text-purple-600'
                    }`}>
                      {example.tone}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
