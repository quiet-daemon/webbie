import { GITHUB_USERNAME } from '../constants';

/**
 * A repository pinned on the GitHub profile.
 */
export interface PinnedProject {
  name: string;
  url: string;
  description: string;
  language: string | null;
  stars: number;
}

const repoUrl = (name: string) =>
  `https://github.com/${GITHUB_USERNAME}/${name}`;

/**
 * Descriptions for pinned repositories that have none on GitHub.
 */
const DESCRIPTIONS: Record<string, string> = {
  'article-date-extract':
    'A Python package that detects, extracts and normalizes the publication date of an online article or blog post.'
};

/**
 * Shown when GITHUB_TOKEN is not set or GitHub can't be reached. Mirrors the
 * pinned repositories on the profile.
 */
export const FALLBACK_PROJECTS: PinnedProject[] = [
  {
    name: 'Trackdown',
    url: repoUrl('Trackdown'),
    description:
      'A single-binary, self-hosted error tracking server that speaks the Sentry wire protocol. Point any existing Sentry SDK at it and it just works.',
    language: 'Go',
    stars: 0
  },
  {
    name: 'Crucible',
    url: repoUrl('Crucible'),
    description:
      'An open-source agent that tries to reproduce the headline results of published computational papers inside a sandbox, and publishes a rerunnable record of each attempt.',
    language: 'Go',
    stars: 0
  },
  {
    name: 'article-date-extract',
    url: repoUrl('article-date-extract'),
    description: DESCRIPTIONS['article-date-extract'],
    language: 'Python',
    stars: 0
  },
  {
    name: 'webbie',
    url: repoUrl('webbie'),
    description: 'My personal website.',
    language: 'TypeScript',
    stars: 0
  }
];

const PINNED_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            url
            description
            stargazerCount
            primaryLanguage { name }
          }
        }
      }
    }
  }
`;

/**
 * Retrieves the repositories pinned on the GitHub profile. Pins are only
 * exposed by the GraphQL API, which always requires a token.
 */
export async function getPinnedProjects(): Promise<PinnedProject[]> {
  if (!process.env.GITHUB_TOKEN) {
    return FALLBACK_PROJECTS;
  }

  try {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query: PINNED_QUERY,
        variables: { login: GITHUB_USERNAME }
      })
    });
    if (!response.ok) {
      throw new Error(`status ${response.status}`);
    }

    // GraphQL reports errors with a 200, leaving `user` empty.
    const { data } = await response.json();
    const projects: PinnedProject[] = data.user.pinnedItems.nodes
      // The repo named after the user only holds the profile README.
      .filter((repo) => repo.name !== GITHUB_USERNAME)
      .map((repo) => ({
        name: repo.name,
        url: repo.url,
        description: repo.description || DESCRIPTIONS[repo.name] || '',
        language: repo.primaryLanguage?.name ?? null,
        stars: repo.stargazerCount
      }));

    return projects.length ? projects : FALLBACK_PROJECTS;
  } catch (e) {
    console.warn('GitHub pinned projects request failed:', e);
    return FALLBACK_PROJECTS;
  }
}
