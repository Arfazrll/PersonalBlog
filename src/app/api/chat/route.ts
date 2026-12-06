import { NextRequest, NextResponse } from 'next/server';
import { isChatMessage, prepareChatMessages, MAX_CHAT_MESSAGES, MAX_CHAT_HISTORY_LENGTH, type ChatMessage } from '@/lib/chat';
import { basicPortfolioReply, buildSystemPrompt } from '@/lib/portfolio-chat';

type AIProvider = 'groq' | 'gemini';

async function providerReply(provider: AIProvider, messages: ChatMessage[], systemPrompt: string, requestSignal: AbortSignal): Promise<string | null> {
    const key = process.env[provider === 'groq' ? 'GROQ_API_KEY' : 'GEMINI_API_KEY']?.trim();
    if (!key) return null;
    const model = provider === 'groq'
        ? process.env.GROQ_MODEL || 'openai/gpt-oss-20b'
        : process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const signal = AbortSignal.any([requestSignal, AbortSignal.timeout(8000)]);
    let status: number | undefined;
    let category = 'network';
    try {
        const response = await fetch(provider === 'groq'
            ? 'https://api.groq.com/openai/v1/chat/completions'
            : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
            method: 'POST',
            signal,
            headers: {
                'Content-Type': 'application/json',
                ...(provider === 'groq' ? { Authorization: `Bearer ${key}` } : { 'x-goog-api-key': key }),
            },
            body: JSON.stringify(provider === 'groq' ? {
                model,
                messages: [{ role: 'system', content: systemPrompt }, ...messages],
                max_completion_tokens: 2048,
                reasoning_effort: 'low',
            } : {
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: messages.map(message => ({ role: message.role === 'assistant' ? 'model' : 'user', parts: [{ text: message.content }] })),
                generationConfig: { maxOutputTokens: 2048 },
            }),
        });
        status = response.status;
        if (!response.ok) {
            category = status === 401 || status === 403 ? 'authentication' : status === 429 ? 'quota' : 'http';
            await response.body?.cancel();
            throw new Error('Provider rejected request');
        }
        category = 'invalid-response';
        const data = await response.json();
        const reply = provider === 'groq' ? data?.choices?.[0]?.message?.content
            : data?.candidates?.[0]?.content?.parts?.filter((part: { text?: unknown; thought?: boolean }) => typeof part.text === 'string' && !part.thought).map((part: { text: string }) => part.text).join('\n');
        if (typeof reply !== 'string' || !reply.trim()) throw new Error('Empty provider response');
        return reply.trim();
    } catch {
        if (!requestSignal.aborted) console.warn('[Chat] Provider unavailable', { provider, model, status, category: signal.aborted ? 'timeout' : category });
        return null;
    }
}

export async function POST(req: NextRequest) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ code: 'INVALID_REQUEST', error: 'Send a valid JSON chat request.' }, { status: 400 });
    }
    const input = body as { messages?: unknown; locale?: unknown } | null;
    if (!input || !Array.isArray(input.messages) || input.messages.length === 0 || input.messages.length > MAX_CHAT_MESSAGES ||
        !input.messages.every(isChatMessage) || input.messages.at(-1)?.role !== 'user' ||
        input.messages.reduce((length, message) => length + message.content.length, 0) > MAX_CHAT_HISTORY_LENGTH ||
        (input.locale !== undefined && input.locale !== 'en' && input.locale !== 'id')) {
        return NextResponse.json({ code: 'INVALID_REQUEST', error: 'Send up to 20 valid messages, ending with your question (2,000 characters per message; 12,000 total).' }, { status: 400 });
    }
    const messages = prepareChatMessages(input.messages.map(({ role, content }) => ({ role, content })));
    const systemPrompt = buildSystemPrompt(input.locale as string | undefined);
    for (const provider of ['groq', 'gemini'] as const) {
        if (req.signal.aborted) return new NextResponse(null, { status: 499 });
        const reply = await providerReply(provider, messages, systemPrompt, req.signal);
        if (reply) return NextResponse.json({ reply, provider });
    }
    if (req.signal.aborted) return new NextResponse(null, { status: 499 });
    return NextResponse.json({ reply: basicPortfolioReply(messages.at(-1)!.content), provider: 'portfolio' });
}

export async function GET() {
    const providers = { groq: !!process.env.GROQ_API_KEY?.trim(), gemini: !!process.env.GEMINI_API_KEY?.trim() };
    return NextResponse.json({ status: 'ok', mode: providers.groq || providers.gemini ? 'ai-configured' : 'basic', providers });
}
