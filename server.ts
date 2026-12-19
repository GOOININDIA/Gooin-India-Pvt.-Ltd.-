import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';

const app = express();
app.set('trust proxy', 1);
app.use(express.json());

function sanitizeHttpUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

interface CachedGithubRelease {
  fetchedAt: number;
  data: {
    available: boolean;
    tagName: string | null;
    name: string | null;
    prerelease: boolean;
    publishedAt: string | null;
    releaseUrl: string;
    apkName: string | null;
    apkSizeBytes: number | null;
    apkDownloadUrl: string | null;
    downloadCount: number | null;
    body: string;
    changelogLines: string[];
  };
}

const RELEASE_CACHE_TTL_MS = 10 * 60 * 1000;
const FALLBACK_GITHUB_REPO_URL = 'https://github.com/GOOININDIA/FAZA-Player';
const releaseGlobalStore = globalThis as typeof globalThis & {
  __fazaReleaseCacheV2?: CachedGithubRelease;
};

function extractChangelogLines(rawBody: string | undefined): string[] {
  if (!rawBody) return [];
  return rawBody
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => Boolean(line) && !/^---+$/.test(line))
    .map((line) =>
      line
        .replace(/^#{1,6}\s+/, '')
        .replace(/^[-*•]\s+/, '')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
        .replace(/\*\*/g, '')
        .trim(),
    )
    .filter(Boolean);
}

app.get('/api/release', async (_req, res) => {
  const cached = releaseGlobalStore.__fazaReleaseCacheV2;
  if (cached && Date.now() - cached.fetchedAt < RELEASE_CACHE_TTL_MS) {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(cached.data);
    return;
  }

  try {
    const ghResp = await fetch(
      'https://api.github.com/repos/GOOININDIA/FAZA-Player/releases?per_page=5',
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'GOOIN-INDIA-FAZA-Player-Site',
        },
      },
    );

    if (!ghResp.ok) {
      throw new Error(`GitHub API returned ${ghResp.status}`);
    }

    const releases = (await ghResp.json()) as Array<{
      draft?: boolean;
      prerelease?: boolean;
      tag_name?: string;
      name?: string;
      published_at?: string;
      html_url?: string;
      body?: string;
      assets?: Array<{
        name?: string;
        size?: number;
        download_count?: number;
        browser_download_url?: string;
      }>;
    }>;

    const valid = (Array.isArray(releases) ? releases : []).filter(
      (r) => !r.draft,
    );
    const chosen = valid.find((r) => !r.prerelease) ?? valid[0];

    if (!chosen) {
      const emptyPayload = {
        available: false,
        tagName: null,
        name: null,
        prerelease: false,
        publishedAt: null,
        releaseUrl: `${FALLBACK_GITHUB_REPO_URL}/releases`,
        apkName: null,
        apkSizeBytes: null,
        apkDownloadUrl: null,
        downloadCount: null,
        body: '',
        changelogLines: [],
      };
      releaseGlobalStore.__fazaReleaseCacheV2 = {
        fetchedAt: Date.now(),
        data: emptyPayload,
      };
      res.json(emptyPayload);
      return;
    }

    const apkAsset =
      (chosen.assets ?? []).find((a) =>
        typeof a.name === 'string' && /\.apk$/i.test(a.name),
      ) ?? chosen.assets?.[0];

    const data = {
      available: true,
      tagName: chosen.tag_name ?? null,
      name: chosen.name ?? chosen.tag_name ?? 'FAZA Player',
      prerelease: Boolean(chosen.prerelease),
      publishedAt: chosen.published_at ?? null,
      releaseUrl:
        sanitizeHttpUrl(chosen.html_url) ?? `${FALLBACK_GITHUB_REPO_URL}/releases`,
      apkName: apkAsset?.name ?? null,
      apkSizeBytes:
        typeof apkAsset?.size === 'number' ? apkAsset.size : null,
      apkDownloadUrl: sanitizeHttpUrl(apkAsset?.browser_download_url),
      downloadCount:
        typeof apkAsset?.download_count === 'number'
          ? apkAsset.download_count
          : null,
      body: typeof chosen.body === 'string' ? chosen.body : '',
      changelogLines: extractChangelogLines(chosen.body),
    };

    releaseGlobalStore.__fazaReleaseCacheV2 = {
      fetchedAt: Date.now(),
      data,
    };
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(data);
  } catch (err) {
    if (cached) {
      res.json(cached.data);
      return;
    }
    res.status(200).json({
      available: false,
      tagName: null,
      name: null,
      prerelease: false,
      publishedAt: null,
      releaseUrl: `${FALLBACK_GITHUB_REPO_URL}/releases`,
      apkName: null,
      apkSizeBytes: null,
      apkDownloadUrl: null,
      downloadCount: null,
      changelogLines: [],
      error: err instanceof Error ? err.message : 'Unable to fetch GitHub release',
    });
  }
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);

  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
