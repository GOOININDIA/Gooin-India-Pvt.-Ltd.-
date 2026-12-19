import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  clearAllOwnerSessions,
  consumeOAuthState,
  createOAuthState,
  createOwnerSession,
  deleteOwnerSession,
  getRedirectUri,
  isAllowedRequestOrigin,
  isValidOwnerSession,
  renderOAuthCallbackHtml,
} from './server/oauthHelpers.ts';
import {
  disconnectGoogleBusiness,
  exchangeAuthorizationCode,
  getAuthStatusPayload,
  getPublicReviewsPayload,
  isOAuthConfigured,
  sanitizeHttpUrl,
  selectBusinessLocation,
  startBackgroundReviewSync,
  syncAllReviewSources,
  syncGoogleReviews,
} from './server/googleReviews.ts';

const GOOGLE_AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_GBP_SCOPE = 'https://www.googleapis.com/auth/business.manage';

const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(cookieParser());

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/auth/google/url', (_req, res) => {
  if (!isOAuthConfigured()) {
    res.status(500).json({
      error:
        'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are not configured in Settings > Secrets.',
    });
    return;
  }

  const clientId = process.env['GOOGLE_CLIENT_ID'] || '';
  const { state, nonce, codeChallenge } = createOAuthState();

  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri('/auth/callback'),
    response_type: 'code',
    scope: GOOGLE_GBP_SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  res.json({ url: `${GOOGLE_AUTHORIZE_URL}?${params.toString()}` });
});

app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const error =
    typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code =
    typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state =
    typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  const stateCheck = consumeOAuthState(state, stateNonce);
  if (error || !code || !stateCheck.valid || !stateCheck.codeVerifier) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, error || 'Invalid OAuth state'));
    return;
  }

  try {
    await exchangeAuthorizationCode(
      code,
      stateCheck.codeVerifier,
      getRedirectUri('/auth/callback'),
    );
    await syncGoogleReviews({ force: true });

    const sessionId = createOwnerSession();
    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true));
  } catch (err) {
    console.error('Google Business Profile OAuth callback error:', err);
    const msg =
      err instanceof Error ? err.message : 'Google token exchange failed';
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, msg));
  }
});

app.get('/api/auth/status', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const isOwner = isValidOwnerSession(sid);
  res.setHeader('Cache-Control', 'no-store');
  res.json(getAuthStatusPayload(isOwner));
});

app.post('/api/auth/logout', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (!isValidOwnerSession(sid)) {
    res.status(401).json({ error: 'Owner session required' });
    return;
  }
  deleteOwnerSession(sid);
  clearAllOwnerSessions();
  disconnectGoogleBusiness();
  res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
  res.json({ ok: true });
});

app.get('/api/reviews', async (_req, res) => {
  try {
    const payload = await getPublicReviewsPayload(true);
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  } catch (err) {
    console.error('GET /api/reviews error:', err);
    res.status(500).json({
      error: 'Unable to load Google reviews right now.',
    });
  }
});

app.post('/api/reviews/sync', async (req, res) => {
  if (req.headers.origin && !isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  try {
    await syncAllReviewSources(true);
    const payload = await getPublicReviewsPayload(false);
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  } catch (err) {
    console.error('POST /api/reviews/sync error:', err);
    res.status(500).json({
      error: 'Unable to synchronize Google reviews right now.',
    });
  }
});

app.post('/api/reviews/select-location', async (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (!isValidOwnerSession(sid)) {
    res.status(401).json({ error: 'Owner session required' });
    return;
  }
  const locationName =
    typeof req.body?.locationName === 'string'
      ? req.body.locationName.trim()
      : '';
  if (!locationName) {
    res.status(400).json({ error: 'Missing locationName' });
    return;
  }

  try {
    await selectBusinessLocation(locationName);
    const payload = await getPublicReviewsPayload(false);
    res.json({ ok: true, ...payload });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Unable to switch location',
    });
  }
});

app.post('/api/reviews/verify', async (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (!isValidOwnerSession(sid)) {
    res.status(401).json({ error: 'Owner session required' });
    return;
  }
  try {
    await syncGoogleReviews({ force: true });
    const status = getAuthStatusPayload(true);
    const reviews = await getPublicReviewsPayload(false);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: !reviews.syncError,
      status,
      totalReviewCount: reviews.totalReviewCount,
      averageRating: reviews.averageRating,
      syncError: reviews.syncError,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Verification failed',
    });
  }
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
    changelogLines: string[];
  };
}

const RELEASE_CACHE_TTL_MS = 10 * 60 * 1000;
const FALLBACK_GITHUB_REPO_URL = 'https://github.com/GOOININDIA/FAZA-Player';
const releaseGlobalStore = globalThis as typeof globalThis & {
  __fazaReleaseCache?: CachedGithubRelease;
};

function extractChangelogLines(rawBody: string | undefined): string[] {
  if (!rawBody) return [];
  return rawBody
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) =>
      line
        .replace(/^[-*]\s+/, '')
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((line) => line.length >= 6 && !/^file:/i.test(line))
    .slice(0, 8);
}

app.get('/api/release', async (_req, res) => {
  const cached = releaseGlobalStore.__fazaReleaseCache;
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
        changelogLines: [],
      };
      releaseGlobalStore.__fazaReleaseCache = {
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
      changelogLines: extractChangelogLines(chosen.body),
    };

    releaseGlobalStore.__fazaReleaseCache = {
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
  startBackgroundReviewSync();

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
