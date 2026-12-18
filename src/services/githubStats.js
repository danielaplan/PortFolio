const CACHE_KEY = 'portfolio_github_stats_v2';
const CACHE_TTL = 60 * 60 * 1000;
const REQUEST_TIMEOUT = 8000;
const inFlightRequests = new Map();

export function getGitHubStatsFallback() {
  return {
    latestRepo: {
      name: 'StudyMate-AI',
      url: 'https://github.com/danielaplan?tab=repositories',
    },
    topLanguages: ['Python', 'Java', 'TS'],
    commitCount: 420,
  };
}

function isStatsData(value) {
  return Boolean(
    value
    && value.latestRepo
    && typeof value.latestRepo.name === 'string'
    && typeof value.latestRepo.url === 'string'
    && Array.isArray(value.topLanguages)
    && Number.isFinite(value.commitCount)
  );
}

function readCachedStats() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    return cached && Number.isFinite(cached.timestamp) && isStatsData(cached.data) ? cached : null;
  } catch (error) {
    console.warn('Failed reading GitHub stats from localStorage cache', error);
    return null;
  }
}

export function fetchGitHubStats() {
  const pendingRequest = inFlightRequests.get(CACHE_KEY);
  if (pendingRequest) return pendingRequest;

  const request = loadGitHubStats().finally(() => {
    inFlightRequests.delete(CACHE_KEY);
  });
  inFlightRequests.set(CACHE_KEY, request);
  return request;
}

async function loadGitHubStats() {
  const cached = typeof window !== 'undefined' ? readCachedStats() : null;
  const cacheAge = cached ? Date.now() - cached.timestamp : Number.POSITIVE_INFINITY;
  if (cached && cacheAge >= 0 && cacheAge < CACHE_TTL) {
    return { data: cached.data, source: 'cache' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch('/api/github-stats', {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`GitHub stats API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    if (!isStatsData(data)) {
      throw new Error('GitHub stats API returned an unexpected response.');
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
      } catch (error) {
        console.warn('Failed writing GitHub stats to localStorage cache', error);
      }
    }

    return { data, source: 'network' };
  } catch (error) {
    console.error('Failed to fetch GitHub account stats:', error);
    if (cached) {
      return { data: cached.data, source: 'stale-cache', error: error.message };
    }

    return {
      data: getGitHubStatsFallback(),
      source: 'fallback',
      error: error.message,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
