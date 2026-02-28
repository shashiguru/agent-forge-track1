import { NextResponse } from 'next/server';
import { getInsforgeClient } from '@/lib/insforge';
import { Tone } from '@/lib/types';

const INSFORGE_API_KEY = process.env.INSFORGE_API_KEY;
const DEMO_MODE = !INSFORGE_API_KEY;

const EMOJIS = ['🚀', '💡', '🎯', '✨', '🔥', '💪', '🌟', '📈', '🎨', '🤖', '💼', '🌍', '⚡', '🏆', '🎓'];
const TONES: Tone[] = ['Professional', 'Bold', 'Friendly', 'Storytelling'];

interface IdeaItem {
  topic: string;
  tone: Tone;
  emoji: string;
}

// Fallback ideas when AI is unavailable
function getRandomFallbackIdeas(): IdeaItem[] {
  const fallbackTopics = [
    'How AI is transforming the future of work',
    'The art of effective remote team collaboration',
    'Why continuous learning is your career superpower',
    'Building authentic connections in a digital world',
    'The mindset shift that accelerated my career growth',
    '3 productivity hacks that changed my workday',
    'What I learned from my biggest professional failure',
    'The underrated skill every leader needs in 2025',
    'How to stand out in a competitive job market',
    'Why emotional intelligence matters more than IQ',
    'The power of saying no to say yes to success',
    'Building a personal brand that opens doors',
  ];

  // Shuffle and pick 6
  const shuffled = fallbackTopics.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 6).map(topic => ({
    topic,
    tone: TONES[Math.floor(Math.random() * TONES.length)],
    emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
  }));
}

export async function GET() {
  try {
    if (DEMO_MODE) {
      console.log('Ideas API: Running in DEMO MODE');
      await new Promise(resolve => setTimeout(resolve, 500));
      return NextResponse.json({ ideas: getRandomFallbackIdeas() });
    }

    const insforge = getInsforgeClient();

    const response = await insforge.ai.chat.completions.create({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a creative LinkedIn content strategist. Generate 6 unique, engaging topic ideas for LinkedIn posts.

REQUIREMENTS:
- Each topic should be specific and actionable
- Topics should be diverse: career, leadership, tech, productivity, personal growth, industry trends
- Topics should be timely and relevant to 2025 professional audience
- Keep each topic to 8-15 words
- Make them thought-provoking and share-worthy

RESPOND IN EXACTLY THIS JSON FORMAT (no markdown, no code blocks):
{
  "ideas": [
    {"topic": "topic text here", "tone": "Professional"},
    {"topic": "topic text here", "tone": "Bold"},
    {"topic": "topic text here", "tone": "Storytelling"},
    {"topic": "topic text here", "tone": "Friendly"},
    {"topic": "topic text here", "tone": "Professional"},
    {"topic": "topic text here", "tone": "Bold"}
  ]
}

Valid tones: Professional, Bold, Friendly, Storytelling
Assign appropriate tones based on the topic nature.`
        },
        {
          role: 'user',
          content: 'Generate 6 fresh, engaging LinkedIn post topic ideas for today. Make them diverse and interesting.'
        }
      ]
    });

    const content = response.data?.choices?.[0]?.message?.content || 
                    response.choices?.[0]?.message?.content || '';

    console.log('Ideas API raw response:', content);

    // Parse the JSON response
    let ideas: IdeaItem[] = [];
    try {
      // Clean the response - remove markdown code blocks if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      }
      if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      cleanContent = cleanContent.trim();

      const parsed = JSON.parse(cleanContent);
      ideas = (parsed.ideas || []).map((idea: { topic: string; tone?: Tone }) => ({
        topic: idea.topic,
        tone: TONES.includes(idea.tone as Tone) ? idea.tone : TONES[Math.floor(Math.random() * TONES.length)],
        emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      }));
    } catch (parseError) {
      console.error('Failed to parse AI ideas response:', parseError);
      ideas = getRandomFallbackIdeas();
    }

    // Ensure we have exactly 6 ideas
    if (ideas.length < 6) {
      const fallback = getRandomFallbackIdeas();
      ideas = [...ideas, ...fallback].slice(0, 6);
    }

    return NextResponse.json({ ideas: ideas.slice(0, 6) });

  } catch (error) {
    console.error('Ideas API error:', error);
    // Return fallback ideas on error
    return NextResponse.json({ ideas: getRandomFallbackIdeas() });
  }
}
