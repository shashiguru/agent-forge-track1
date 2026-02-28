'use client';

import { useState, useRef } from 'react';
import { GeneratorForm } from '@/components/GeneratorForm';
import { ResultView } from '@/components/ResultView';
import { LoadingSteps } from '@/components/LoadingSteps';
import { HistorySidebar, HistorySidebarRef } from '@/components/HistorySidebar';
import { generateContent } from '@/lib/api';
import { GenerateRequest, GenerateResponse, GenerationStep } from '@/lib/types';
import { GeneratedPost } from '@/lib/insforge';

export default function Home() {
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [currentStep, setCurrentStep] = useState<GenerationStep>('idle');
  const [error, setError] = useState<string | null>(null);
  const [topic, setTopic] = useState('');
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | undefined>();
  const historySidebarRef = useRef<HistorySidebarRef>(null);

  const handleGenerate = async (request: GenerateRequest) => {
    setError(null);
    setResult(null);
    setTopic(request.topic);
    setSelectedHistoryId(undefined);
    
    try {
      setCurrentStep('generating-text');
      
      const response = await generateContent(request);
      
      setCurrentStep('generating-image');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setCurrentStep('generating-video');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setResult(response);
      setCurrentStep('complete');
      
      // Refresh history after successful generation
      historySidebarRef.current?.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setCurrentStep('error');
    }
  };

  const handleRegenerate = () => {
    setResult(null);
    setCurrentStep('idle');
    setError(null);
    setTopic('');
    setSelectedHistoryId(undefined);
  };

  const handleHistorySelect = (post: GeneratedPost) => {
    setResult({
      text: post.text,
      image_url: post.image_url,
      video_url: post.video_url,
    });
    setTopic(post.topic);
    setCurrentStep('complete');
    setError(null);
    setSelectedHistoryId(post.id);
  };

  const isLoading = currentStep !== 'idle' && currentStep !== 'complete' && currentStep !== 'error';
  const hasContent = result || isLoading || error;

  return (
    <main className="h-screen overflow-hidden py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1600px] mx-auto h-full flex flex-col">
        {/* 3-Column Layout */}
        <div className="grid gap-6 lg:grid-cols-[340px_1fr_300px] flex-1 min-h-0">
          {/* Left Column - Form + Ideas */}
          <div className="overflow-y-auto h-full">
            <GeneratorForm 
              onSubmit={handleGenerate} 
              isLoading={isLoading}
              compact={true}
            />
          </div>

          {/* Center Column - Results */}
          <div className="glass-card rounded-2xl overflow-y-auto h-full p-5">
            {!hasContent && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center py-16">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#0077b5]/10 to-[#00a0dc]/10 flex items-center justify-center">
                    <svg className="w-10 h-10 text-[#0077b5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h2 className="text-lg font-bold text-gray-800 mb-2">Ready to Create</h2>
                  <p className="text-sm text-gray-500 max-w-xs mx-auto">
                    Enter a topic on the left or try one of the example ideas to generate your LinkedIn launch package
                  </p>
                </div>
              </div>
            )}

            {hasContent && (
              <div className="space-y-6 animate-slide-up">
                {/* Current Topic Badge */}
                {topic && (
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#e7a33e] to-[#f5c06d] flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Topic</p>
                      <p className="text-sm text-gray-900 truncate font-medium">{topic}</p>
                    </div>
                    {selectedHistoryId && (
                      <span className="text-[10px] px-2 py-1 bg-gray-100 text-gray-500 rounded-full">From History</span>
                    )}
                  </div>
                )}

                {/* Loading Steps */}
                {isLoading && (
                  <LoadingSteps currentStep={currentStep} />
                )}

                {/* Error Display */}
                {error && (
                  <div className="glass-card rounded-2xl p-5 border-l-4 border-[#cc1016] animate-slide-up">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#cc1016] to-[#ef4444] flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900">Generation failed</h3>
                        <p className="text-sm text-gray-600 mt-1">{error}</p>
                        <button
                          onClick={handleRegenerate}
                          className="mt-3 text-sm font-semibold text-[#0077b5] hover:text-[#004182] underline underline-offset-2 transition-colors"
                        >
                          Try again
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Results Section */}
                {result && (
                  <ResultView 
                    result={result} 
                    onRegenerate={handleRegenerate} 
                  />
                )}
              </div>
            )}
          </div>

          {/* Right Column - History */}
          <div className="h-full overflow-hidden">
            <HistorySidebar 
              ref={historySidebarRef}
              onSelect={handleHistorySelect} 
              selectedId={selectedHistoryId}
            />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center py-2 flex-shrink-0">
          <p className="text-[10px] text-gray-400">
            Powered by{' '}
            <span className="font-semibold text-[#0077b5]">Insforge</span>,{' '}
            <span className="font-semibold text-[#8b5cf6]">WaveSpeed AI</span>,{' '}
            <span className="font-semibold text-[#e7a33e]">Zeabur</span>, and{' '}
            <span className="font-semibold text-gray-600">Qoder</span>
          </p>
        </footer>
      </div>
    </main>
  );
}
