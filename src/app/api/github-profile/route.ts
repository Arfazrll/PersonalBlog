import { NextRequest, NextResponse } from 'next/server';

const githubUser = 'spooferkrish';

export async function GET(req: NextRequest) {
    const signal = AbortSignal.any([req.signal, AbortSignal.timeout(8000)]);
    try {
        const [user, repos, events] = await Promise.all([
            '', '/repos?per_page=100&sort=updated', '/events?per_page=15',
        ].map(async path => {
            const response = await fetch(`https://api.github.com/users/${githubUser}${path}`, {
                headers: { Accept: 'application/vnd.github+json' },
                next: { revalidate: 900 },
                signal,
            });
            if (!response.ok) throw new Error('GitHub request failed');
            return response.json();
        }));
        if (!user || typeof user.login !== 'string' || !Array.isArray(repos) || !Array.isArray(events)) {
            throw new Error('Invalid GitHub data');
        }
        return NextResponse.json({
            user: { login: user.login, followers: user.followers, public_repos: user.public_repos },
            repos: repos.map(repo => ({ stargazers_count: repo.stargazers_count, language: repo.language })),
            events,
        }, { headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' } });
    } catch {
        return NextResponse.json({ error: 'GitHub profile is temporarily unavailable.' }, { status: 503 });
    }
}
