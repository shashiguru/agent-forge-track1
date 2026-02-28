'use client';

import { GenerationStep } from '@/lib/types';

interface LoadingStepsProps {
  currentStep: GenerationStep;
}

const STEP_CONFIG = [
  {
    id: 'generating-text',
    title: 'Writing Your Post',
    subtitle: 'AI is crafting engaging LinkedIn content...',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    gradient: 'from-[#0077b5] to-[#00a0dc]',
    bgGradient: 'from-blue-50 to-cyan-50',
    tips: ['Analyzing your topic', 'Optimizing for engagement', 'Adding professional tone'],
  },
  {
    id: 'generating-image',
    title: 'Creating Image',
    subtitle: 'Generating branded visual content...',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    gradient: 'from-[#8b5cf6] to-[#a78bfa]',
    bgGradient: 'from-purple-50 to-violet-50',
    tips: ['Designing layout', 'Applying brand colors', 'Rendering high quality'],
  },
  {
    id: 'generating-video',
    title: 'Making Video',
    subtitle: 'Producing animated teaser video...',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
    gradient: 'from-[#ef4444] to-[#f87171]',
    bgGradient: 'from-red-50 to-orange-50',
    tips: ['Animating elements', 'Adding transitions', 'Encoding video'],
  },
];

export function LoadingSteps({ currentStep }: LoadingStepsProps) {
  const currentIndex = STEP_CONFIG.findIndex(s => s.id === currentStep);
  const current = STEP_CONFIG.find(s => s.id === currentStep);

  if (!current || currentStep === 'idle' || currentStep === 'complete' || currentStep === 'error') {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="relative">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-gray-600">Progress</span>
          <span className="text-sm font-bold text-[#0077b5]">
            Step {currentIndex + 1} of {STEP_CONFIG.length}
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[#0077b5] via-[#8b5cf6] to-[#ef4444] transition-all duration-1000 ease-out"
            style={{ width: `${((currentIndex + 0.5) / STEP_CONFIG.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Active Step Card */}
      <div className={`glass-card rounded-2xl p-6 border-2 border-transparent bg-gradient-to-br ${current.bgGradient} animate-slide-up animate-glow`}>
        <div className="flex items-start gap-4">
          {/* Animated Icon */}
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${current.gradient} flex items-center justify-center text-white animate-float shadow-lg`}>
            {current.icon}
          </div>
          
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-1">{current.title}</h3>
            <p className="text-gray-600 text-sm mb-4">{current.subtitle}</p>
            
            {/* Animated Progress Tips */}
            <div className="space-y-2">
              {current.tips.map((tip, i) => (
                <div 
                  key={i}
                  className="flex items-center gap-2 text-sm"
                  style={{ animationDelay: `${i * 200}ms` }}
                >
                  <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${current.gradient} flex items-center justify-center animate-pulse`}>
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Wave Animation */}
        <div className="mt-4 flex justify-center gap-1">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className={`w-1.5 rounded-full bg-gradient-to-t ${current.gradient} animate-bounce`}
              style={{ 
                height: `${12 + (i % 3) * 8}px`,
                animationDelay: `${i * 100}ms`,
                animationDuration: '0.8s'
              }}
            />
          ))}
        </div>
      </div>

      {/* Step Pills */}
      <div className="flex justify-center gap-3">
        {STEP_CONFIG.map((step, index) => {
          const isActive = index === currentIndex;
          const isComplete = index < currentIndex;
          
          return (
            <div
              key={step.id}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                isActive 
                  ? `bg-gradient-to-r ${step.gradient} text-white shadow-lg scale-105`
                  : isComplete
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {isComplete ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                  {index + 1}
                </span>
              )}
              <span className="text-sm font-medium hidden sm:inline">
                {step.title.split(' ')[0]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
