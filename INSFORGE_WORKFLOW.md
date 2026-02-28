# Insforge Workflow Definition

This document defines the workflow to be created in the Insforge UI for the AI LinkedIn Launch Studio.

## Workflow Overview

**Name:** `linkedin-launch-studio`  
**Description:** Generates LinkedIn posts with branded images and animated videos  
**Input:** `{ topic: string, tone: string }`  
**Output:** `{ text: string, image_url: string, video_url: string }`

---

## Workflow Steps

### Step 1: Generate LinkedIn Post Text (LLM)

**Type:** LLM  
**Model:** gpt-4o or claude-3.5-sonnet (recommended)

**System Prompt:**
```
You are an expert LinkedIn content strategist who writes engaging, professional posts.
Your task is to write a LinkedIn post based on the given topic and tone.

Guidelines:
- Write 150-300 words
- Use appropriate formatting (paragraphs, bullet points if relevant)
- Include 3-5 relevant hashtags at the end
- Match the requested tone perfectly
- Start with a strong hook
- End with a call-to-action or thought-provoking question
- Do NOT use emojis unless the tone is "Friendly"
```

**User Prompt:**
```
Topic: {{input.topic}}
Tone: {{input.tone}}

Write a compelling LinkedIn post about this topic in the specified tone.
```

**Output Variable:** `post_text`

---

### Step 2: Generate Image Prompt (LLM)

**Type:** LLM  
**Model:** gpt-4o-mini or claude-3-haiku

**System Prompt:**
```
You are an expert prompt engineer for AI image generation. 
Create detailed, professional prompts for image generation based on LinkedIn post content.

Guidelines:
- Create a prompt suitable for professional image generation
- Include style descriptors (modern, professional, clean)
- Mention aspect ratio (square 1:1 for LinkedIn)
- Keep it under 500 characters
- Focus on visual metaphors related to the topic
- Use professional, corporate-friendly imagery
```

**User Prompt:**
```
LinkedIn Post Content:
{{step1.post_text}}

Topic: {{input.topic}}

Create a detailed image generation prompt for a branded LinkedIn post image.
The image should be professional, modern, and visually appealing.
```

**Output Variable:** `image_prompt`

---

### Step 3: Generate Image via WaveSpeed (HTTP)

**Type:** HTTP Request

**Method:** POST  
**URL:** `{{env.WAVESPEED_IMAGE_URL}}`  
**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer {{env.WAVESPEED_API_KEY}}"
}
```

**Body:**
```json
{
  "prompt": "{{step2.image_prompt}}",
  "size": "1024x1024",
  "n": 1,
  "model": "wavespeed-image-v1"
}
```

**Response Mapping:**
- Extract `image_url` from response (adapt based on actual WaveSpeed response format)
- Common paths: `data[0].url`, `url`, `image_url`

**Output Variable:** `generated_image_url`

---

### Step 4: Generate Video Prompt (LLM)

**Type:** LLM  
**Model:** gpt-4o-mini or claude-3-haiku

**System Prompt:**
```
You are an expert at creating prompts for AI video generation.
Create short, dynamic video prompts for 5-8 second animated teasers.

Guidelines:
- Create a prompt for a short animated video (5-8 seconds)
- Include motion descriptors (flowing, transitioning, revealing)
- Reference the image concept but add animation
- Keep it under 300 characters
- Focus on subtle, professional motion suitable for LinkedIn
```

**User Prompt:**
```
LinkedIn Post Content:
{{step1.post_text}}

Image Prompt Used:
{{step2.image_prompt}}

Create a short video generation prompt for a 5-8 second animated teaser.
The video should complement the image and post content.
```

**Output Variable:** `video_prompt`

---

### Step 5: Generate Video via WaveSpeed (HTTP)

**Type:** HTTP Request

**Method:** POST  
**URL:** `{{env.WAVESPEED_VIDEO_URL}}`  
**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer {{env.WAVESPEED_API_KEY}}"
}
```

**Body:**
```json
{
  "prompt": "{{step4.video_prompt}}",
  "duration": 5,
  "resolution": "720p",
  "model": "wavespeed-video-v1"
}
```

**Response Mapping:**
- Extract `video_url` from response
- Common paths: `data[0].url`, `url`, `video_url`

**Output Variable:** `generated_video_url`

---

### Step 6: Return Final Result

**Type:** Output / Return

**Output Schema:**
```json
{
  "text": "{{step1.post_text}}",
  "image_url": "{{step3.generated_image_url}}",
  "video_url": "{{step5.generated_video_url}}"
}
```

---

## Environment Variables Required in Insforge

Configure these in your Insforge workspace settings:

| Variable | Description | Example |
|----------|-------------|---------|
| `WAVESPEED_API_KEY` | Your WaveSpeed AI API key | `ws_live_xxxxxxxx` |
| `WAVESPEED_IMAGE_URL` | WaveSpeed Image API endpoint | `https://api.wavespeed.ai/v1/images/generations` |
| `WAVESPEED_VIDEO_URL` | WaveSpeed Video API endpoint | `https://api.wavespeed.ai/v1/videos/generations` |

---

## Workflow Diagram

```
┌─────────────────┐
│  Input: topic   │
│       tone      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Step 1: LLM     │
│ Generate Post   │
│     Text        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Step 2: LLM     │
│ Generate Image  │
│     Prompt      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Step 3: HTTP    │
│ WaveSpeed Image │
│     API         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Step 4: LLM     │
│ Generate Video  │
│     Prompt      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Step 5: HTTP    │
│ WaveSpeed Video │
│     API         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Output: JSON   │
│ {text, image,   │
│  video}_url }   │
└─────────────────┘
```

---

## Notes for Implementation

1. **Error Handling:** Configure retry logic for HTTP steps (2-3 retries with exponential backoff)

2. **Rate Limiting:** Be aware of WaveSpeed API rate limits and implement appropriate delays if needed

3. **Response Parsing:** WaveSpeed API response format may vary. Common formats:
   ```json
   // Format 1
   { "data": [{ "url": "https://..." }] }
   
   // Format 2
   { "url": "https://..." }
   
   // Format 3 (base64)
   { "data": [{ "b64_json": "..." }] }
   ```
   
   If base64 is returned, you'll need to store it and return a data URL or upload to storage.

4. **Timeouts:** Set appropriate timeouts for generation steps:
   - LLM steps: 30 seconds
   - Image generation: 60 seconds
   - Video generation: 120 seconds

5. **Testing:** Test the workflow with sample inputs before connecting the frontend
