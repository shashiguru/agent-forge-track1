# AI LinkedIn Launch Studio

A multimodal AI application that generates complete LinkedIn launch packages: engaging post text, branded images, and animated teaser videos. Built for the Agent Forge Hackathon (Track 1: Multimodal AI Applications).

## Overview

AI LinkedIn Launch Studio transforms your ideas into ready-to-publish LinkedIn content. Simply enter a topic, select a tone, and get:

- **Generated Post Text** - Professionally written LinkedIn content
- **Branded Image** - AI-generated visual asset
- **Animated Video** - Short 5-8 second teaser video

## How It Works

1. User enters a topic and selects a tone (Professional, Bold, Friendly, Storytelling)
2. The app calls the Insforge workflow orchestrator
3. Insforge chains multiple AI operations:
   - LLM generates the LinkedIn post text
   - LLM creates an optimized image prompt
   - WaveSpeed AI generates the branded image
   - LLM creates a video animation prompt
   - WaveSpeed AI generates the animated teaser
4. Results are displayed with copy/download options

## Sponsor Integrations

| Sponsor | Integration | Evidence |
|---------|-------------|----------|
| **WaveSpeed AI** | Image + Video generation | HTTP API calls in Insforge workflow steps 3 & 5 |
| **Zeabur** | One-click deployment | Deployed at [your-zeabur-url] |
| **Qoder** | Agentic coding assistant | This entire app was built with Qoder assistance |
| **Insforge** | Backend workflow orchestrator | Core workflow engine chaining 6 steps (2 LLM + 2 HTTP + I/O) |

## Architecture

```mermaid
graph TB
    A[User] -->|Topic + Tone| B[Next.js Frontend]
    B -->|POST /api/generate| C[Next.js API Route]
    C -->|HTTP POST + Bearer Token| D[Insforge Workflow]
    D -->|Step 1| E[LLM: Generate Post Text]
    D -->|Step 2| F[LLM: Generate Image Prompt]
    D -->|Step 3| G[HTTP: WaveSpeed Image API]
    D -->|Step 4| H[LLM: Generate Video Prompt]
    D -->|Step 5| I[HTTP: WaveSpeed Video API]
    D -->|JSON Response| C
    C -->|{text, image_url, video_url}| B
    B -->|Display Results| A
```

## Tech Stack

- **Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes (server-side secrets handling)
- **Workflow Engine:** Insforge
- **Image/Video Generation:** WaveSpeed AI
- **Deployment:** Zeabur
- **Development:** Qoder (AI coding assistant)

## Project Structure

```
agent-forge-track1/
├── apps/
│   └── web/                    # Next.js application
│       ├── app/
│       │   ├── page.tsx        # Main UI page
│       │   ├── layout.tsx      # Root layout
│       │   └── api/
│       │       └── generate/
│       │           └── route.ts # API route proxy
│       ├── components/
│       │   ├── GeneratorForm.tsx
│       │   ├── ResultView.tsx
│       │   └── LoadingSteps.tsx
│       ├── lib/
│       │   ├── api.ts          # Frontend API client
│       │   └── types.ts        # TypeScript types
│       ├── .env.example
│       └── package.json
├── INSFORGE_WORKFLOW.md        # Complete workflow spec
└── README.md                   # This file
```

## Setup

### Prerequisites

- Node.js 18+
- npm or pnpm
- Insforge account with workflow configured
- WaveSpeed AI API key

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd agent-forge-track1/apps/web
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
INSFORGE_API_KEY=your_insforge_api_key
INSFORGE_WORKFLOW_URL=https://api.insforge.ai/v1/workflows/YOUR_WORKFLOW_ID/execute
WAVESPEED_API_KEY=your_wavespeed_api_key
WAVESPEED_IMAGE_URL=https://api.wavespeed.ai/v1/images/generations
WAVESPEED_VIDEO_URL=https://api.wavespeed.ai/v1/videos/generations
```

4. Set up Insforge workflow:
   - Open Insforge dashboard
   - Create new workflow using spec in `INSFORGE_WORKFLOW.md`
   - Configure environment variables in Insforge settings
   - Copy workflow execution URL to your `.env.local`

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Deployment (Zeabur)

### One-Click Deploy

1. Push your code to GitHub
2. Log in to [Zeabur](https://zeabur.com)
3. Click "Deploy New Service"
4. Select your GitHub repository
5. Zeabur will auto-detect Next.js and configure build settings

### Environment Variables

In Zeabur dashboard, add these environment variables:

| Variable | Value |
|----------|-------|
| `INSFORGE_API_KEY` | Your Insforge API key |
| `INSFORGE_WORKFLOW_URL` | Your workflow execution URL |
| `WAVESPEED_API_KEY` | Your WaveSpeed API key |
| `WAVESPEED_IMAGE_URL` | WaveSpeed image endpoint |
| `WAVESPEED_VIDEO_URL` | WaveSpeed video endpoint |

### Build Configuration

Zeabur auto-detects Next.js. Build settings:
- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Output Directory:** `.next`

## Demo Script (2 Minutes)

### Setup (15 seconds)
1. Open the deployed app URL
2. "Welcome to AI LinkedIn Launch Studio"

### Demo Flow (90 seconds)

**Step 1: Try Example (10s)**
- Click "Try Example" button
- Show pre-filled topic: "How AI agents are revolutionizing content creation for marketers"
- Tone is set to "Professional"

**Step 2: Generate (60s)**
- Click "Generate Launch Package"
- Show loading steps progressing:
  - "Writing Post..." -> checkmark
  - "Creating Image..." -> checkmark
  - "Making Video..." -> checkmark

**Step 3: Results (20s)**
- Show generated LinkedIn post text
- Click "Copy Text" button
- Show branded image preview
- Show animated video player
- Mention: "All powered by Insforge orchestrating WaveSpeed AI"

**Step 4: Regenerate (10s)**
- Click "Generate Another"
- Ready for next demo

### Key Talking Points

- "This entire app was built with Qoder, an AI coding assistant"
- "Insforge handles the complex workflow orchestration"
- "WaveSpeed AI powers both image and video generation"
- "Deployed seamlessly on Zeabur with one click"

## API Reference

### POST /api/generate

Generate a complete LinkedIn launch package.

**Request:**
```json
{
  "topic": "string (required)",
  "tone": "Professional | Bold | Friendly | Storytelling"
}
```

**Response:**
```json
{
  "text": "string - Generated LinkedIn post",
  "image_url": "string - URL to generated image",
  "video_url": "string - URL to generated video"
}
```

**Error Response:**
```json
{
  "error": "string - Error message"
}
```

## Development Notes

### Built With Qoder

This application was developed using Qoder, an agentic coding assistant that:
- Generated the complete project structure
- Wrote all React components with TypeScript
- Created the API route with proper error handling
- Produced the Insforge workflow specification
- Wrote comprehensive documentation

### Security Considerations

- API keys are stored server-side only (Next.js API routes)
- No secrets exposed to frontend
- Input validation on both client and server
- CORS headers configured for API routes

## Troubleshooting

### Common Issues

**"Server configuration error"**
- Check that all environment variables are set in `.env.local`
- Verify `INSFORGE_API_KEY` and `INSFORGE_WORKFLOW_URL` are correct

**"Failed to generate content"**
- Verify Insforge workflow is published and active
- Check WaveSpeed API key has sufficient credits
- Review Insforge workflow execution logs

**Images/Videos not loading**
- Check browser console for CORS errors
- Verify WaveSpeed returned valid URLs
- If base64 returned, update workflow to handle data URLs

## License

MIT License - Built for Agent Forge Hackathon 2025

## Acknowledgments

- **WaveSpeed AI** for multimodal generation APIs
- **Zeabur** for seamless deployment platform
- **Qoder** for AI-powered development assistance
- **Insforge** for powerful workflow orchestration
