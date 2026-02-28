export type Tone = 'Professional' | 'Bold' | 'Friendly' | 'Storytelling';

export interface GenerateRequest {
  topic: string;
  tone: Tone;
}

export interface GenerateResponse {
  text: string;
  image_url: string;
  video_url: string;
}

export interface ApiError {
  error: string;
  details?: string;
}

export type GenerationStep = 
  | 'idle'
  | 'generating-text'
  | 'generating-image'
  | 'generating-video'
  | 'complete'
  | 'error';

export interface StepStatus {
  id: GenerationStep;
  label: string;
  description: string;
}

export const STEPS: StepStatus[] = [
  { id: 'idle', label: 'Ready', description: 'Waiting to start' },
  { id: 'generating-text', label: 'Writing Post', description: 'Crafting your LinkedIn content...' },
  { id: 'generating-image', label: 'Creating Image', description: 'Generating branded visuals...' },
  { id: 'generating-video', label: 'Making Video', description: 'Producing animated teaser...' },
  { id: 'complete', label: 'Complete', description: 'All done!' },
  { id: 'error', label: 'Error', description: 'Something went wrong' },
];
