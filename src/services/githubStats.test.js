// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchGitHubStats } from './githubStats';

const CACHE_KEY = 'portfolio_github_stats_v2';
const NETWORK_STATS = {
  latestRepo: { name: 'Portfolio', url: 'https://github.com/danielaplan/Portfolio' },
  topLanguages: ['TS', 'JS', 'Python'],
  commitCount: 420,
};

function jsonResponse(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('fetchGitHubStats', () => {
  it('fetches the server route and caches valid stats', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(NETWORK_STATS));
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchGitHubStats();

    expect(fetchMock).toHaveBeenCalledWith('/api/github-stats', expect.objectContaining({
      headers: { Accept: 'application/json' },
    }));
    expect(result.source).toBe('network');
    expect(result.data).toEqual(NETWORK_STATS);
    expect(JSON.parse(localStorage.getItem(CACHE_KEY)).data).toEqual(NETWORK_STATS);
  });

  it('uses a fresh local cache without requesting the API route', async () => {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: NETWORK_STATS }));
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchGitHubStats();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.source).toBe('cache');
    expect(result.data).toEqual(NETWORK_STATS);
  });

  it('uses the requested static fallback when the API fails without a cache', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));

    const result = await fetchGitHubStats();

    expect(result.source).toBe('fallback');
    expect(result.data.latestRepo.name).toBe('StudyMate-AI');
    expect(result.data.topLanguages).toEqual(['Python', 'Java', 'TS']);
    expect(result.data.commitCount).toBe(420);
  });
});
