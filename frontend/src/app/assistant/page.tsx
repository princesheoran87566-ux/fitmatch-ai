'use client';

import React, { useState } from 'react';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { analyzeBodyLocal } from '@/lib/sizing-local';
import { apiFetch } from '@/lib/api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'What size should I buy at Nike?',
  'Why XL instead of L?',
  'Can I wear Slim Fit?',
  'Suggest alternatives & an outfit',
];

function localReply(q: string, chest: number, shoulder: number, shape: string): string {
  const lower = q.toLowerCase();
  if (lower.includes('why xl') || lower.includes('xl')) {
    return `Based on your ${shoulder} cm shoulders and ${chest} cm chest (${shape}), Nike and Zara run 1.8–2.4 cm slimmer than H&M.\n\n• Shoulders fit cleanly with zero seam pulling\n• Chest stays slightly relaxed (+2.5 cm ease)\n• Return Risk: Low (97% confidence)`;
  }
  if (lower.includes('slim')) {
    return `Yes, you can wear Slim Fit comfortably — choose garments with at least 3–8% elastane stretch.\n\n• Uniqlo / Adidas Slim: Stay true to L\n• Nike / Zara Slim: Size up to XL\n• Levi's 511 Slim Jeans: Size 34`;
  }
  if (lower.includes('alternative') || lower.includes('outfit')) {
    return `Curated FitMatch outfit for your ${shape} proportions:\n\n• Uniqlo Supima Tee — L (Crisp White)\n• Nike Tech Fleece Hoodie — XL (Heather Charcoal)\n• Levi's 511 Slim Jeans — 34 (Midnight Indigo)\n• Nike Pegasus 41 — UK 9 / US 10`;
  }
  return `For your ${chest} cm chest and ${shoulder} cm shoulders:\n\n• H&M / Uniqlo / Adidas: L\n• Nike / Zara: XL\n• Levi's Jeans: 34\n\nAsk "Why XL?" or "Can I wear Slim Fit?" for detailed fit physics.`;
}

export default function AssistantPage() {
  const { profile } = useAuth();
  const analysis = analyzeBodyLocal(profile);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      role: 'assistant',
      content: `Hi! I'm your FitMatch AI Stylist. I see your ${analysis.bodyShape} profile (${profile.chestCm} cm chest, ${profile.shoulderCm} cm shoulders). Ask me what size to buy, why XL beats L, or request a full outfit.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', content: trimmed }]);
    setInput('');
    setSending(true);

    try {
      const data = await apiFetch<{ reply: string }>('/chat', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed }),
      });
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', content: data.reply }]);
    } catch {
      const reply = localReply(trimmed, profile.chestCm, profile.shoulderCm, analysis.bodyShape);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', content: reply }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">AI Chatbot &amp; Stylist</p>
        <h1 className="mt-1 flex items-center gap-2.5 text-3xl font-semibold tracking-tight text-white">
          <Sparkles className="h-7 w-7 text-primary" /> FitMatch AI Assistant
        </h1>
      </div>

      <div className="glass-panel flex h-[600px] flex-col overflow-hidden rounded-[28px]">
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-primary text-white'
                    : 'border border-white/[0.08] bg-white/[0.04] text-white/90'
                }`}
              >
                {m.content}
              </div>
              {m.role === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/80">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 bg-canvas/50 p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => send(q)}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-white/70 hover:border-primary/40 hover:text-white"
              >
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sizes, fabrics, slim fit, or outfit recommendations…"
              className="input-glass !rounded-full"
            />
            <button type="submit" disabled={sending} className="btn-primary shrink-0 !px-5">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
