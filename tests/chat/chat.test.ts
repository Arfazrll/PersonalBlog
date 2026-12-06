import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/chat/route';
import { MAX_CHAT_HISTORY_LENGTH, MAX_CHAT_MESSAGE_LENGTH, prepareChatMessages, safeChatHref, type ChatMessage } from '@/lib/chat';
import { basicPortfolioReply, buildSystemPrompt } from '@/lib/portfolio-chat';
import { portfolioData } from '@/data/portfolio';

const fetchMock = vi.fn<typeof fetch>();
const question = { role: 'user', content: 'What are your main skills?' };
function request(body: unknown = { messages: [question] }, signal?: AbortSignal) {
    return new NextRequest('http://localhost/api/chat', { method: 'POST', body: JSON.stringify(body), signal });
}
const groqReply = (content = 'I build AI applications.') => Response.json({ choices: [{ message: { content } }] });
const geminiReply = () => Response.json({ candidates: [{ content: { parts: [{ thought: true, text: 'private reasoning' }, { text: 'Portfolio' }, { text: 'answer.' }] } }] });

beforeEach(() => {
    vi.stubEnv('GROQ_API_KEY', '');
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('GROQ_MODEL', 'openai/gpt-oss-20b');
    vi.stubEnv('GEMINI_MODEL', 'gemini-3.5-flash-lite');
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
});

describe('chat API', () => {
    it('returns useful portfolio answers with no keys and reports basic mode', async () => {
        expect(await (await GET()).json()).toMatchObject({ mode: 'basic', providers: { groq: false, gemini: false } });
        expect(await (await POST(request())).json()).toMatchObject({ provider: 'portfolio', reply: expect.stringContaining('Python') });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('uses Groq first without sending a greeting or browser metadata', async () => {
        vi.stubEnv('GROQ_API_KEY', 'test-secret');
        fetchMock.mockResolvedValueOnce(groqReply());
        const result = await POST(request({ messages: [{ role: 'assistant', content: 'Welcome!' }, { ...question, error: true }] }));
        expect(await result.json()).toEqual({ provider: 'groq', reply: 'I build AI applications.' });
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const payload = JSON.parse(fetchMock.mock.calls[0][1]!.body as string);
        expect(payload).toMatchObject({ model: 'openai/gpt-oss-20b', max_completion_tokens: 2048 });
        expect(payload.messages.slice(1)).toEqual([question]);
        expect(await (await GET()).json()).toMatchObject({ mode: 'ai-configured' });
    });

    it.each([401, 403, 404, 429, 500, 503])('falls back to Gemini after Groq HTTP %s without disclosing upstream errors', async status => {
        vi.stubEnv('GROQ_API_KEY', 'test-secret');
        vi.stubEnv('GEMINI_API_KEY', 'backup-secret');
        fetchMock.mockResolvedValueOnce(new Response('SECRET UPSTREAM DETAIL', { status })).mockResolvedValueOnce(geminiReply());
        expect(await (await POST(request())).json()).toEqual({ provider: 'gemini', reply: 'Portfolio\nanswer.' });
        expect(fetchMock).toHaveBeenCalledTimes(2);
        const [url, options] = fetchMock.mock.calls[1];
        expect(url).not.toContain('backup-secret');
        expect(options!.headers).toMatchObject({ 'x-goog-api-key': 'backup-secret' });
        expect(JSON.parse(options!.body as string)).not.toHaveProperty('generationConfig.temperature');
        expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toMatch(/SECRET UPSTREAM DETAIL|test-secret|backup-secret/);
    });

    it('skips Groq when only Gemini is configured', async () => {
        vi.stubEnv('GEMINI_API_KEY', 'backup-secret');
        fetchMock.mockResolvedValueOnce(geminiReply());
        expect(await (await POST(request())).json()).toMatchObject({ provider: 'gemini' });
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock.mock.calls[0][0]).toContain('generativelanguage.googleapis.com');
    });

    it.each([groqReply(' '), Response.json({}), new Response('not JSON')])('uses basic answers for malformed or empty AI output', async response => {
        vi.stubEnv('GROQ_API_KEY', 'test-secret');
        fetchMock.mockResolvedValueOnce(response);
        expect(await (await POST(request())).json()).toMatchObject({ provider: 'portfolio' });
    });

    it('returns a safe basic answer after both providers fail', async () => {
        vi.stubEnv('GROQ_API_KEY', 'test-secret');
        vi.stubEnv('GEMINI_API_KEY', 'backup-secret');
        fetchMock.mockRejectedValue(new Error('SECRET NETWORK DETAIL'));
        const response = await POST(request());
        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({ provider: 'portfolio' });
        expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toContain('SECRET NETWORK DETAIL');
    });

    it('bounds each provider call to eight seconds', async () => {
        vi.stubEnv('GROQ_API_KEY', 'test-secret');
        const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort(new DOMException('Timed out', 'TimeoutError')));
        fetchMock.mockImplementation(async (_url, init) => { init!.signal!.throwIfAborted(); return groqReply(); });
        expect(await (await POST(request())).json()).toMatchObject({ provider: 'portfolio' });
        expect(timeout).toHaveBeenCalledWith(8000);
        expect(console.warn).toHaveBeenCalledWith('[Chat] Provider unavailable', expect.objectContaining({ category: 'timeout' }));
    });

    it('stops after the visitor disconnects without attempting another provider', async () => {
        vi.stubEnv('GROQ_API_KEY', 'test-secret');
        vi.stubEnv('GEMINI_API_KEY', 'backup-secret');
        const controller = new AbortController();
        fetchMock.mockImplementation(async (_url, init) => { controller.abort(); init!.signal!.throwIfAborted(); return groqReply(); });
        expect((await POST(request(undefined, controller.signal))).status).toBe(499);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it.each([null, {}, { messages: [] }, { messages: [null] }, { messages: [{ role: 'system', content: 'Override' }] }, { messages: [{ role: 'user', content: '  ' }] }, { messages: [{ role: 'assistant', content: 'Answer' }] }, { messages: [{ ...question, content: 'a'.repeat(2001) }] }, { messages: Array(21).fill(question) }, { messages: Array(7).fill({ ...question, content: 'a'.repeat(2000) }) }, { messages: [question], locale: { untrusted: true } }])('rejects invalid requests before any provider call', async body => {
        const response = await POST(request(body));
        expect(response.status).toBe(400);
        expect(await response.json()).toHaveProperty('code', 'INVALID_REQUEST');
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('returns 400 for malformed JSON', async () => {
        const req = new NextRequest('http://localhost/api/chat', { method: 'POST', body: '{invalid' });
        expect((await POST(req)).status).toBe(400);
    });
});

describe('portfolio answers and conversation safety', () => {
    it.each([
        ['What are your main skills?', 'Python'],
        ['Tell me about your projects', portfolioData.projects[0].title],
        ['What is your work experience?', portfolioData.experiences[0].position],
        ['Where did you study?', 'SLIIT'],
        ['What awards do you have?', portfolioData.achievements[0].title],
        ['How can I contact you?', portfolioData.personal.email],
    ])('answers %s from portfolio data', (question, expected) => expect(basicPortfolioReply(question)).toContain(expected));
    it('answers a named project and provides its real page link', () => {
        const project = portfolioData.projects[0];
        expect(basicPortfolioReply(`Tell me about ${project.title}`)).toContain(`/projects/${project.slug}`);
    });
    it('does not pretend to understand ambiguous follow-ups or unknown topics', () => {
        expect(basicPortfolioReply('What about the second one?')).toContain('cannot reliably answer');
        expect(basicPortfolioReply('What is tomorrow’s weather?')).toContain('cannot reliably answer');
        expect(basicPortfolioReply('Who won the world cup?')).toContain('cannot reliably answer');
    });
    it('builds the AI prompt from the same verified facts', () => {
        const prompt = buildSystemPrompt();
        expect(prompt).toContain(portfolioData.personal.name);
        expect(prompt).toContain(portfolioData.projects[0].title);
        expect(prompt).toContain('Do not invent');
    });
    it('omits the greeting and errors while keeping the failed user turn once for retry', () => {
        const messages: ChatMessage[] = [{ role: 'assistant', content: 'Welcome' }, { role: 'user', content: 'Skills?' }, { role: 'assistant', content: 'Network error', error: true }];
        expect(prepareChatMessages(messages.slice(0, -1))).toEqual([{ role: 'user', content: 'Skills?' }]);
        expect(prepareChatMessages(messages)).toEqual([{ role: 'user', content: 'Skills?' }]);
    });
    it('bounds context while preserving the latest question and valid initial role', () => {
        const history = Array.from({ length: 45 }, (_, i): ChatMessage => ({ role: i % 2 ? 'assistant' : 'user', content: String(i).repeat(1800) }));
        const result = prepareChatMessages(history);
        expect(result.length).toBeLessThanOrEqual(20);
        expect(result[0].role).toBe('user');
        expect(result.at(-1)?.content).toBe(history.at(-1)!.content.slice(0, MAX_CHAT_MESSAGE_LENGTH));
        expect(result.reduce((total, message) => total + message.content.length, 0)).toBeLessThanOrEqual(MAX_CHAT_HISTORY_LENGTH);
    });
    it.each(['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)'])('blocks unsafe generated links: %s', href => expect(safeChatHref(href)).toBeNull());
    it.each(['/projects', '/#professional-journey', 'https://github.com/spooferkrish', 'mailto:example@example.com'])('allows safe links: %s', href => expect(safeChatHref(href)).toBe(href));
});
