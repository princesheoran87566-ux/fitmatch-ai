import OpenAI from 'openai';
import { env } from '../config/env';

const client = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

export interface StylistMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function generateOpenAIReply(messages: StylistMessage[]): Promise<string | null> {
  if (!client) return null;
  try {
    const completion = await client.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages,
      temperature: 0.4,
      max_tokens: 450,
    });
    return completion.choices[0]?.message?.content ?? null;
  } catch (err) {
    console.warn('[OpenAI] Fallback to deterministic sizing assistant:', (err as Error).message);
    return null;
  }
}
