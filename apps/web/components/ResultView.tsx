'use client';

import { useState } from 'react';
import { GenerateResponse } from '@/lib/types';
import { copyToClipboard } from '@/lib/api';

interface ResultViewProps {
  result: GenerateResponse;
  onRegenerate: () => void;
}

export function ResultView({ result, onRegenerate }: ResultViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Success Badge */}
      <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-xl w-fit">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#057642] to-[#0a9956] flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <span className="text-sm font-semibold text-green-800">Launch Package Ready!</span>
      </div>

      {/* Generated Text - Card 1 */}
      <div className="glass-card rounded-2xl p-5 animate-slide-up" style={{ animationDelay: '0ms' }}>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0077b5] to-[#00a0dc] flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            LinkedIn Post
          </h2>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-gray-100 to-gray-50 hover:from-gray-200 hover:to-gray-100 border border-gray-200 rounded-lg text-xs font-medium transition-all hover:-translate-y-0.5"
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5 text-[#057642]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#057642]">Copied!</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </>
            )}
          </button>
        </div>
        <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-4 whitespace-pre-wrap text-gray-800 text-sm leading-relaxed border border-[rgba(0,119,181,0.1)] max-h-64 overflow-y-auto">
          {result.text}
        </div>
      </div>

      {/* Media Grid - Cards 2 & 3 */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Generated Image */}
        <div className="glass-card rounded-2xl p-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <h2 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#8b5cf6] to-[#a78bfa] flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            Branded Image
          </h2>
          <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-50 rounded-xl overflow-hidden border border-[rgba(0,119,181,0.1)]">
            {result.image_url ? (
              <img
                src={result.image_url}
                alt="Generated branded image"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                No image
              </div>
            )}
          </div>
          {result.image_url && (
            <a
              href={result.image_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-[#8b5cf6] to-[#a78bfa] hover:from-[#7c3aed] hover:to-[#8b5cf6] text-white rounded-lg text-xs font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </a>
          )}
        </div>

        {/* Generated Video */}
        <div className="glass-card rounded-2xl p-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <h2 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#ef4444] to-[#f87171] flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            Animated Teaser
          </h2>
          <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-50 rounded-xl overflow-hidden border border-[rgba(0,119,181,0.1)]">
            {result.video_url ? (
              <video
                src={result.video_url}
                controls
                className="w-full h-full object-cover"
                poster={result.image_url}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                No video
              </div>
            )}
          </div>
          {result.video_url && (
            <a
              href={result.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-[#ef4444] to-[#f87171] hover:from-[#dc2626] hover:to-[#ef4444] text-white rounded-lg text-xs font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </a>
          )}
        </div>
      </div>

      {/* Regenerate Button */}
      <div className="flex justify-center animate-slide-up" style={{ animationDelay: '300ms' }}>
        <button
          onClick={onRegenerate}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-xl text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Generate Another
        </button>
      </div>
    </div>
  );
}
