import { NextRequest, NextResponse } from 'next/server';
import { GenerateRequest, GenerateResponse } from '@/lib/types';
import { getInsforgeClient } from '@/lib/insforge';

// Environment variables (server-side only)
const INSFORGE_API_KEY = process.env.INSFORGE_API_KEY;
const WAVESPEED_API_KEY = process.env.WAVESPEED_API_KEY;
const WAVESPEED_IMAGE_URL = process.env.WAVESPEED_IMAGE_URL;
const WAVESPEED_VIDEO_URL = process.env.WAVESPEED_VIDEO_URL;

// Helper function to poll WaveSpeed task until complete
async function pollWaveSpeedTask(resultUrl: string, apiKey: string, maxAttempts = 60, intervalMs = 2000): Promise<string[]> {
  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(resultUrl, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    
    if (!response.ok) {
      throw new Error(`Status check failed: ${response.status}`);
    }
    
    const data = await response.json();
    const status = data?.data?.status || data?.status;
    
    if (status === 'completed' || status === 'succeeded') {
      return data?.data?.outputs || data?.outputs || [];
    } else if (status === 'failed' || status === 'error') {
      throw new Error(`Task failed: ${data?.data?.error || data?.error || 'Unknown error'}`);
    }
    
    // Wait before next poll
    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }
  
  throw new Error('Task polling timeout');
}

// Demo mode - set FORCE_DEMO_MODE=true to always use mock data
// Otherwise, demo mode activates when credentials are missing
const FORCE_DEMO_MODE = process.env.FORCE_DEMO_MODE === 'true';
const DEMO_MODE = FORCE_DEMO_MODE || !INSFORGE_API_KEY || !WAVESPEED_API_KEY || !WAVESPEED_IMAGE_URL || !WAVESPEED_VIDEO_URL;

function generateMockResponse(topic: string, tone: string): GenerateResponse {
  const toneStyles: Record<string, string> = {
    Professional: 'with data-driven insights and industry expertise',
    Bold: 'with a provocative take that challenges the status quo',
    Friendly: 'in a warm, approachable way that resonates with everyone',
    Storytelling: 'through a compelling narrative that captivates readers',
  };

  const mockText = `🚀 ${topic}

I've been thinking a lot about this lately, and here's what I've discovered ${toneStyles[tone] || toneStyles.Professional}.

The future is being shaped right now by those who dare to innovate. Here are 3 key insights:

✅ First, embrace change as your competitive advantage
✅ Second, build systems that scale with your vision  
✅ Third, never stop learning and iterating

What's your take on this? I'd love to hear your thoughts in the comments below.

#Innovation #AI #FutureOfWork #Leadership #Technology`;

  return {
    text: mockText,
    image_url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1024&h=1024&fit=crop',
    video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  };
}

export async function POST(request: NextRequest) {
  // Parse request body with error handling
  let body: GenerateRequest;
  try {
    body = await request.json();
  } catch (error) {
    console.error('Failed to parse request body:', error);
    return NextResponse.json(
      { error: 'Invalid JSON in request body' },
      { status: 400 }
    );
  }

  try {
    // Validate input
    if (!body.topic || typeof body.topic !== 'string' || body.topic.trim().length === 0) {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }

    if (!body.tone || !['Professional', 'Bold', 'Friendly', 'Storytelling'].includes(body.tone)) {
      return NextResponse.json(
        { error: 'Valid tone is required' },
        { status: 400 }
      );
    }

    // Demo mode - return mock data for testing/demo purposes
    if (DEMO_MODE) {
      console.log('Running in DEMO MODE - returning mock data');
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      const mockResult = generateMockResponse(body.topic.trim(), body.tone);
      return NextResponse.json(mockResult);
    }

    // Use Insforge AI client for real generation
    const insforge = getInsforgeClient();
    
    // Step 1: Generate LinkedIn Post Text using Insforge AI
    const postResponse = await insforge.ai.chat.completions.create({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert LinkedIn content strategist. Write engaging professional posts.
Guidelines:
- Write 150-300 words
- Use appropriate formatting (paragraphs, bullet points if relevant)
- Include 3-5 relevant hashtags at the end
- Match the requested tone perfectly
- Start with a strong hook
- End with a call-to-action or thought-provoking question
- Only use emojis if tone is "Friendly"`
        },
        {
          role: 'user',
          content: `Topic: ${body.topic}\nTone: ${body.tone}\n\nWrite a compelling LinkedIn post about this topic in the specified tone.`
        }
      ]
    });

    console.log('Post response:', JSON.stringify(postResponse));
    // Try both response structures (SDK may wrap differently)
    const postText = postResponse.data?.choices?.[0]?.message?.content || 
                     postResponse.choices?.[0]?.message?.content || '';

    // Step 2: Generate Image Prompt
    const imagePromptResponse = await insforge.ai.chat.completions.create({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert prompt engineer for AI image generation for LinkedIn professional content.

CRITICAL REQUIREMENTS:
- Create PROFESSIONAL, BUSINESS-APPROPRIATE images only
- Images must DIRECTLY relate to the specific topic provided
- Use modern, clean, corporate visual style
- Include relevant business elements: office settings, technology, professionals, charts, devices
- NO fantasy, cartoon characters, anime, or unrelated artistic content
- NO children, medieval settings, or fictional characters
- Square 1:1 aspect ratio optimized for LinkedIn
- Under 400 characters

Focus on: technology, business professionals, modern workspaces, digital innovation, data visualization`
        },
        {
          role: 'user',
          content: `Topic: ${body.topic}\n\nCreate a professional image prompt that visually represents this specific business topic. The image should be suitable for a LinkedIn post.`
        }
      ]
    });

    console.log('Image prompt response:', JSON.stringify(imagePromptResponse));
    // Try both response structures (SDK may wrap differently)
    let imagePrompt = imagePromptResponse.data?.choices?.[0]?.message?.content || 
                      imagePromptResponse.choices?.[0]?.message?.content || '';
    
    // Fallback prompt if AI returns empty
    if (!imagePrompt || imagePrompt.trim().length === 0) {
      console.log('Image prompt was empty, using fallback');
      imagePrompt = `Professional business image showing ${body.topic}. Modern corporate style, technology and innovation theme, clean minimalist design, blue and white color scheme, suitable for LinkedIn professional network.`;
    }
    console.log('Final image prompt:', imagePrompt);

    // Step 3: Generate Image via WaveSpeed
    let imageUrl = '';
    
    try {
      const imageResponse = await fetch(WAVESPEED_IMAGE_URL!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${WAVESPEED_API_KEY}`
        },
        body: JSON.stringify({
          prompt: imagePrompt,
          size: '1024x1024',
          enable_safety_checker: false
        })
      });

      // Check if response is OK
      if (!imageResponse.ok) {
        const errorText = await imageResponse.text();
        throw new Error(`Image API error: ${imageResponse.status} - ${errorText}`);
      }

      const imageData = await imageResponse.json();
      console.log('WaveSpeed image response:', JSON.stringify(imageData));
      
      // WaveSpeed returns a URL for polling the result
      const resultUrl = imageData?.data?.urls?.get;
      
      if (resultUrl) {
        // Poll for completion
        console.log('Polling for image result:', resultUrl);
        const outputs = await pollWaveSpeedTask(resultUrl, WAVESPEED_API_KEY!);
        imageUrl = outputs[0] || '';
      } else {
        // Try to get URL directly from response
        imageUrl = imageData?.data?.outputs?.[0] || imageData?.outputs?.[0] || 
                   imageData?.data?.[0]?.url || imageData?.url || imageData?.image_url || '';
      }
      
      // Validate that we got a URL
      if (!imageUrl) {
        console.warn('No image URL found in response:', imageData);
      }
    } catch (error) {
      console.error('Image generation failed:', error);
      // Continue with empty imageUrl (will use fallback)
    }

    // Step 4: Generate Video Prompt
    const videoPromptResponse = await insforge.ai.chat.completions.create({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Create prompts for AI video generation for LinkedIn professional content.

CRITICAL REQUIREMENTS:
- 5-8 second animated teaser videos
- PROFESSIONAL, BUSINESS-APPROPRIATE content only
- Must relate to the specific topic
- Include motion: zooming, panning, transitioning, data flowing
- Modern corporate/tech visual style
- NO fantasy, cartoon, anime, or fictional characters
- Under 250 characters

Focus on: technology animations, business motion graphics, professional transitions`
        },
        {
          role: 'user',
          content: `Topic: ${body.topic}\n\nCreate a professional video prompt for a 5-8 second animated teaser that visually represents this business topic.`
        }
      ]
    });

    console.log('Video prompt response:', JSON.stringify(videoPromptResponse));
    // Try both response structures (SDK may wrap differently)
    let videoPrompt = videoPromptResponse.data?.choices?.[0]?.message?.content || 
                      videoPromptResponse.choices?.[0]?.message?.content || '';
    
    // Fallback prompt if AI returns empty
    if (!videoPrompt || videoPrompt.trim().length === 0) {
      console.log('Video prompt was empty, using fallback');
      videoPrompt = `Professional motion graphics animation about ${body.topic}. Smooth camera movement, modern tech visuals, data flowing, clean corporate style, 5 seconds duration.`;
    }
    console.log('Final video prompt:', videoPrompt);

    // Step 5: Generate Video via WaveSpeed
    let videoUrl = '';
    
    try {
      const videoResponse = await fetch(WAVESPEED_VIDEO_URL!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${WAVESPEED_API_KEY}`
        },
        body: JSON.stringify({
          prompt: videoPrompt,
          duration: 8,  // Veo 3.1 supports 4, 6, or 8 seconds
          resolution: '1080p',  // 720p, 1080p, or 4k
          aspect_ratio: '16:9',  // 16:9 or 9:16
          generate_audio: true,  // Native audio generation
        })
      });

      // Check if response is OK
      if (!videoResponse.ok) {
        const errorText = await videoResponse.text();
        throw new Error(`Video API error: ${videoResponse.status} - ${errorText}`);
      }

      const videoData = await videoResponse.json();
      console.log('WaveSpeed video response:', JSON.stringify(videoData));
      
      // WaveSpeed returns a URL for polling the result
      const resultUrl = videoData?.data?.urls?.get;
      
      if (resultUrl) {
        // Poll for completion (videos take longer, use more attempts)
        console.log('Polling for video result:', resultUrl);
        const outputs = await pollWaveSpeedTask(resultUrl, WAVESPEED_API_KEY!, 120, 3000);
        videoUrl = outputs[0] || '';
      } else {
        // Try to get URL directly from response
        videoUrl = videoData?.data?.outputs?.[0] || videoData?.outputs?.[0] || 
                   videoData?.data?.[0]?.url || videoData?.url || videoData?.video_url || '';
      }
      
      // Validate that we got a URL
      if (!videoUrl) {
        console.warn('No video URL found in response:', videoData);
      }
    } catch (error) {
      console.error('Video generation failed:', error);
      // Continue with empty videoUrl (will use fallback)
    }

    const result: GenerateResponse = {
      text: postText,
      image_url: imageUrl,
      video_url: videoUrl,
    };

    // Save to Insforge database
    try {
      const insforgeDb = getInsforgeClient();
      const { error: dbError } = await insforgeDb.database
        .from('generated_posts')
        .insert([{
          topic: body.topic.trim(),
          tone: body.tone,
          text: result.text,
          image_url: result.image_url,
          video_url: result.video_url,
        }]);
      
      if (dbError) {
        console.error('Database insert error:', dbError);
      } else {
        console.log('Post saved to database');
      }
    } catch (dbError) {
      // Don't fail the request if database save fails
      console.error('Failed to save to database:', dbError);
    }

    return NextResponse.json(result);

  } catch (error) {
    console.error('API route error:', error);
    // Fall back to demo mode on any error
    console.log('Falling back to DEMO MODE due to error');
    await new Promise(resolve => setTimeout(resolve, 1500));
    const mockResult = generateMockResponse(body.topic.trim(), body.tone);
    return NextResponse.json(mockResult);
  }
}

// Handle OPTIONS for CORS (if needed for direct API access)
export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
