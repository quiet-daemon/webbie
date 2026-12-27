import { FALLBACK_PROJECTS, getPinnedProjects } from '../src/lib/github';

const mockFetch = (body: unknown, ok = true) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok,
    status: ok ? 200 : 401,
    json: async () => body
  });
};

const repo = (name: string, description: string | null = null) => ({
  name,
  url: `https://github.com/quiet-daemon/${name}`,
  description,
  stargazerCount: 3,
  primaryLanguage: null
});

describe('getPinnedProjects', () => {
  beforeEach(() => {
    process.env.GITHUB_TOKEN = 'token';
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    delete process.env.GITHUB_TOKEN;
    jest.restoreAllMocks();
  });

  it('maps pinned repos and skips the profile README repo', async () => {
    mockFetch({
      data: {
        user: {
          pinnedItems: {
            nodes: [
              repo('Trackdown', 'Error tracking'),
              repo('article-date-extract'),
              repo('quiet-daemon')
            ]
          }
        }
      }
    });
    const projects = await getPinnedProjects();
    expect(projects.map((p) => p.name)).toEqual([
      'Trackdown',
      'article-date-extract'
    ]);
    expect(projects[0]).toMatchObject({ stars: 3, language: null });
    expect(projects[1].description).toMatch(/publication date/);
  });

  it('falls back without calling GitHub when there is no token', async () => {
    delete process.env.GITHUB_TOKEN;
    mockFetch({});
    expect(await getPinnedProjects()).toBe(FALLBACK_PROJECTS);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('falls back on HTTP and GraphQL errors', async () => {
    mockFetch({}, false);
    expect(await getPinnedProjects()).toBe(FALLBACK_PROJECTS);
    mockFetch({ data: { user: null }, errors: [{}] });
    expect(await getPinnedProjects()).toBe(FALLBACK_PROJECTS);
  });
});
