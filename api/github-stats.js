const USERNAME = 'danielaplan';
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const CACHE_CONTROL = 'public, s-maxage=3600, stale-while-revalidate=86400';

function sendJson(res, status, body) {
  res.setHeader('Cache-Control', status === 200 ? CACHE_CONTROL : 'no-store');
  return res.status(status).json(body);
}

async function fetchGitHubJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'daniel-aplan-portfolio',
      ...options.headers,
    },
  });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.message || `GitHub API error: ${response.status}`);
  }
  if (body.errors?.length) {
    throw new Error(body.errors.map((error) => error.message).join('; '));
  }

  return body;
}

function buildRepoStats(repos) {
  if (!Array.isArray(repos)) {
    throw new Error('GitHub returned an unexpected repository response.');
  }

  const ownedRepos = repos.filter((repo) => !repo.fork);
  const latestRepo = ownedRepos[0];
  if (!latestRepo?.name || !latestRepo.html_url) {
    throw new Error('No public GitHub repository was found.');
  }

  const languageCounts = new Map();
  for (const repo of ownedRepos) {
    if (repo.language) {
      languageCounts.set(repo.language, (languageCounts.get(repo.language) || 0) + 1);
    }
  }

  const topLanguages = [...languageCounts.entries()]
    .sort(([languageA, countA], [languageB, countB]) => countB - countA || languageA.localeCompare(languageB))
    .slice(0, 3)
    .map(([language]) => {
      if (language === 'TypeScript') return 'TS';
      if (language === 'JavaScript') return 'JS';
      return language;
    });

  return {
    latestRepo: { name: latestRepo.name, url: latestRepo.html_url },
    topLanguages,
  };
}

async function fetchGraphQLCommitCount(username, token, signal) {
  const now = new Date();
  const from = new Date(now.getTime() - YEAR_MS);
  const query = `
    query ($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          totalCommitContributions
          restrictedContributionsCount
        }
      }
    }
  `;
  const body = await fetchGitHubJson('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables: { login: username, from: from.toISOString(), to: now.toISOString() },
    }),
    signal,
  });

  const contributions = body.data?.user?.contributionsCollection;
  if (!contributions) {
    throw new Error('GitHub GraphQL did not return contribution data.');
  }

  const publicCommits = Number(contributions.totalCommitContributions);
  const restrictedCommits = Number(contributions.restrictedContributionsCount);
  if (!Number.isFinite(publicCommits) || !Number.isFinite(restrictedCommits)) {
    throw new Error('GitHub GraphQL returned invalid contribution counts.');
  }

  return publicCommits + restrictedCommits;
}

async function fetchRestCommitCount(username, signal) {
  const oneYearAgo = new Date(Date.now() - YEAR_MS).toISOString().slice(0, 10);
  const query = `author:${username} committer-date:>${oneYearAgo}`;
  const url = `https://api.github.com/search/commits?q=${encodeURIComponent(query)}&per_page=1`;
  const body = await fetchGitHubJson(url, {
    headers: { Accept: 'application/vnd.github+json' },
    signal,
  });

  if (!Number.isFinite(body.total_count)) {
    throw new Error('GitHub commit search returned an invalid total.');
  }

  return body.total_count;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const encodedUsername = encodeURIComponent(USERNAME);
    const [repos, commitCount] = await Promise.all([
      fetchGitHubJson(
        `https://api.github.com/users/${encodedUsername}/repos?sort=pushed&per_page=100`,
        { signal: controller.signal },
      ),
      process.env.GITHUB_TOKEN
        ? fetchGraphQLCommitCount(USERNAME, process.env.GITHUB_TOKEN, controller.signal)
        : fetchRestCommitCount(USERNAME, controller.signal),
    ]);

    return sendJson(res, 200, { ...buildRepoStats(repos), commitCount });
  } catch (error) {
    console.error('Failed to build GitHub stats response:', error);
    return sendJson(res, 502, { error: 'GitHub stats are temporarily unavailable.' });
  } finally {
    clearTimeout(timeoutId);
  }
};
