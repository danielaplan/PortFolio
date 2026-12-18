import { afterEach, describe, expect, it, vi } from 'vitest';
import handler from './github-stats';

function jsonResponse(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function mockResponse() {
  return {
    headers: {},
    statusCode: null,
    body: null,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function makeRepos() {
  return [
    { name: 'Latest', html_url: 'https://github.com/danielaplan/Latest', language: 'TypeScript', fork: false },
    { name: 'Another TS repo', html_url: 'https://github.com/danielaplan/Another-TS', language: 'TypeScript', fork: false },
    { name: 'JavaScript', html_url: 'https://github.com/danielaplan/JavaScript', language: 'JavaScript', fork: false },
    { name: 'Python', html_url: 'https://github.com/danielaplan/Python', language: 'Python', fork: false },
    { name: 'Fork', html_url: 'https://github.com/other/Fork', language: 'Rust', fork: true },
  ];
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('GET /api/github-stats', () => {
  it('uses authenticated GraphQL contributions and returns cached repo stats', async () => {
    vi.stubEnv('GITHUB_TOKEN', 'server-only-token');
    const fetchMock = vi.fn((url) => Promise.resolve(
      String(url).endsWith('/graphql')
        ? jsonResponse({
          data: {
            user: {
              contributionsCollection: {
                totalCommitContributions: 400,
                restrictedContributionsCount: 20,
              },
            },
          },
        })
        : jsonResponse(makeRepos())
    ));
    vi.stubGlobal('fetch', fetchMock);
    const res = mockResponse();

    await handler({ method: 'GET' }, res);

    expect(res.statusCode).toBe(200);
    expect(res.headers['Cache-Control']).toContain('s-maxage=3600');
    expect(res.body).toEqual({
      latestRepo: { name: 'Latest', url: 'https://github.com/danielaplan/Latest' },
      topLanguages: ['TS', 'JS', 'Python'],
      commitCount: 420,
    });
    const graphqlRequest = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/graphql'))[1];
    expect(graphqlRequest.headers.Authorization).toBe('Bearer server-only-token');
    expect(JSON.stringify(res.body)).not.toContain('server-only-token');
  });

  it('uses REST commit search when no token is configured', async () => {
    vi.stubEnv('GITHUB_TOKEN', '');
    const fetchMock = vi.fn((url) => Promise.resolve(
      String(url).includes('/search/commits')
        ? jsonResponse({ total_count: 63 })
        : jsonResponse(makeRepos())
    ));
    vi.stubGlobal('fetch', fetchMock);
    const res = mockResponse();

    await handler({ method: 'GET' }, res);

    const searchUrl = new URL(fetchMock.mock.calls.find(([url]) => String(url).includes('/search/commits'))[0]);
    expect(searchUrl.searchParams.get('q')).toMatch(/^author:danielaplan committer-date:>/);
    expect(res.body.commitCount).toBe(63);
  });

  it('rejects non-GET methods', async () => {
    const res = mockResponse();

    await handler({ method: 'POST' }, res);

    expect(res.statusCode).toBe(405);
    expect(res.headers.Allow).toBe('GET');
  });
});
