import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/github-profile/route';

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => vi.stubGlobal('fetch', fetchMock));
afterEach(() => { vi.unstubAllGlobals(); fetchMock.mockReset(); });

it('starts public GitHub requests in parallel and caches successful data for fifteen minutes', async () => {
    const resolvers: ((response: Response) => void)[] = [];
    fetchMock.mockImplementation(() => new Promise<Response>(resolve => resolvers.push(resolve)));
    const pending = GET(new NextRequest('http://localhost/api/github-profile'));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const fixtures = [{ login: 'spooferkrish', followers: 8, public_repos: 6, private_gists: 9 }, [{ stargazers_count: 5, language: 'Python', description: 'Not needed' }], []];
    resolvers.forEach((resolve, index) => resolve(Response.json(fixtures[index])));
    const response = await pending;
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('public, s-maxage=900, stale-while-revalidate=3600');
    expect(await response.json()).toMatchObject({ user: { login: 'spooferkrish' }, repos: [{ stargazers_count: 5, language: 'Python' }], events: [] });
    for (const [url, options] of fetchMock.mock.calls) {
        expect(String(url)).toMatch(/^https:\/\/api.github.com\/users\/spooferkrish/);
        expect(options!.headers).not.toHaveProperty('Authorization');
        expect(options!.next).toEqual({ revalidate: 900 });
        expect(options!.signal).toBeInstanceOf(AbortSignal);
    }
});

it.each([new Response('Provider details', { status: 429 }), Response.json({ invalid: true })])('does not cache upstream failures or return provider details', async result => {
    fetchMock.mockResolvedValue(result);
    const response = await GET(new NextRequest('http://localhost/api/github-profile'));
    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBeNull();
    expect(await response.json()).toEqual({ error: 'GitHub profile is temporarily unavailable.' });
});
