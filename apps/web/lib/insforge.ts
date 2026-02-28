import { createClient } from '@insforge/sdk';

// Insforge base URL (main app, not functions)
const INSFORGE_BASE_URL = 'https://z3vf22s3.us-east.insforge.app';

// Server-side Insforge client
export function getInsforgeClient() {
  const anonKey = process.env.INSFORGE_API_KEY || '';
  
  return createClient({
    baseUrl: INSFORGE_BASE_URL,
    anonKey,
  });
}

// Types for our generated_posts table
export interface GeneratedPost {
  id?: string;
  topic: string;
  tone: string;
  text: string;
  image_url: string;
  video_url: string;
  created_at?: string;
}
