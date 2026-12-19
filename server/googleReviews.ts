import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_GOOGLE_REVIEW_URL = 'https://g.page/r/CdNHcBhWIl0kEBI/review';
export const SYNC_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes automatic sync
const MANUAL_SYNC_COOLDOWN_MS = 15 * 1000; // 15 seconds rate-limit guard
const CACHE_DIR = path.resolve('.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'gbp-sync-state.json');

export interface GbpLocationSummary {
  name: string; // Canonical v4 path: accounts/{accountId}/locations/{locationId}
  title: string;
  storeCode?: string;
  mapsUri?: string;
  newReviewUri?: string;
  placeId?: string;
}

export interface NormalizedGoogleReview {
  reviewId: string;
  reviewerName: string;
  reviewerPhotoUrl: string | null;
  isAnonymous: boolean;
  starRating: number;
  comment: string;
  createTime: string | null;
  updateTime: string | null;
  reviewReply: {
    comment: string;
    updateTime: string | null;
  } | null;
}

export type SyncStatus =
  | 'disconnected'
  | 'idle'
  | 'syncing'
  | 'synced'
  | 'rate_limited'
  | 'error';

interface PersistedGbpState {
  accessToken: string | null;
  refreshToken: string | null;
  tokenExpiresAt: number;
  locations: GbpLocationSummary[];
  selectedLocationName: string | null;
  reviews: NormalizedGoogleReview[];
  averageRating: number | null;
  totalReviewCount: number;
  lastSyncedAt: number | null;
  lastAttemptAt: number | null;
  rateLimitedUntil: number;
  syncError: string | null;
}

interface PlacesFallbackCache {
  placeId: string | null;
  businessTitle: string | null;
  averageRating: number | null;
  totalReviewCount: number;
  mapsUri: string | null;
  reviews: NormalizedGoogleReview[];
  lastSyncedAt: number | null;
  syncError: string | null;
}

const globalSyncStore = globalThis as typeof globalThis & {
  __gbpState?: PersistedGbpState;
  __gbpInFlightSync?: Promise<void> | null;
  __gbpSyncIntervalStarted?: boolean;
  __placesFallbackCache?: PlacesFallbackCache;
  __placesInFlightSync?: Promise<void> | null;
};

function createEmptyState(): PersistedGbpState {
  return {
    accessToken: null,
    refreshToken: null,
    tokenExpiresAt: 0,
    locations: [],
    selectedLocationName: null,
    reviews: [],
    averageRating: null,
    totalReviewCount: 0,
    lastSyncedAt: null,
    lastAttemptAt: null,
    rateLimitedUntil: 0,
    syncError: null,
  };
}

function loadStateFromDisk(): PersistedGbpState {
  try {
    if (!fs.existsSync(CACHE_FILE)) return createEmptyState();
    const raw = fs.readFileSync(CACHE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedGbpState>;
    return {
      ...createEmptyState(),
      ...parsed,
      locations: Array.isArray(parsed.locations) ? parsed.locations : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    };
  } catch {
    return createEmptyState();
  }
}

function getState(): PersistedGbpState {
  if (!globalSyncStore.__gbpState) {
    globalSyncStore.__gbpState = loadStateFromDisk();
  }
  return globalSyncStore.__gbpState;
}

function persistState(state: PersistedGbpState): void {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true, mode: 0o700 });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(state), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.warn('Unable to persist GBP sync cache:', err);
  }
}

export function isOAuthConfigured(): boolean {
  return Boolean(
    process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET'],
  );
}

export function isConnected(): boolean {
  const state = getState();
  return Boolean(state.refreshToken || (state.accessToken && state.tokenExpiresAt > Date.now()));
}

export function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function parseStarRating(rating: unknown): number {
  if (typeof rating === 'number' && rating >= 1 && rating <= 5) {
    return Math.round(rating);
  }
  switch (rating) {
    case 'FIVE':
      return 5;
    case 'FOUR':
      return 4;
    case 'THREE':
      return 3;
    case 'TWO':
      return 2;
    case 'ONE':
      return 1;
    default:
      return 0;
  }
}

function toCanonicalV4LocationName(accountName: string, rawLocationName: string): string {
  const cleanAccount = accountName.replace(/^\/+|\/+$/g, '');
  const cleanLoc = rawLocationName.replace(/^\/+|\/+$/g, '');
  if (cleanLoc.startsWith('accounts/')) {
    return cleanLoc;
  }
  if (cleanLoc.startsWith('locations/')) {
    return `${cleanAccount}/${cleanLoc}`;
  }
  return `${cleanAccount}/locations/${cleanLoc}`;
}

const GBP_LOCATION_NAME_REGEX = /^accounts\/[^/\s]+\/locations\/[^/\s]+$/;

export function isValidGbpLocationName(value: string | undefined): boolean {
  return Boolean(value && GBP_LOCATION_NAME_REGEX.test(value.trim()));
}

export function getEnvGbpLocationName(): string | null {
  const raw = process.env['GOOGLE_GBP_LOCATION_NAME']?.trim();
  return raw && isValidGbpLocationName(raw) ? raw : null;
}

export function getSelectedLocation(): GbpLocationSummary | null {
  const state = getState();
  const envPreferred = getEnvGbpLocationName();
  const targetName = envPreferred || state.selectedLocationName;

  if (targetName) {
    const matched = state.locations.find((loc) => loc.name === targetName);
    if (matched) return matched;
    if (envPreferred && targetName === envPreferred) {
      return {
        name: envPreferred,
        title: 'GOOIN INDIA PVT. LTD. · FAZA Player',
      };
    }
  }

  return state.locations[0] ?? null;
}

export async function exchangeAuthorizationCode(
  code: string,
  codeVerifier: string,
  redirectUri: string,
): Promise<void> {
  const clientId = process.env['GOOGLE_CLIENT_ID'] || '';
  const clientSecret = process.env['GOOGLE_CLIENT_SECRET'] || '';

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      client_secret: clientSecret,
      code,
      code_verifier: codeVerifier,
      redirect_uri: redirectUri,
    }),
  });

  const tokenData = (await tokenResp.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };

  if (!tokenResp.ok || !tokenData.access_token) {
    throw new Error(
      tokenData.error_description || tokenData.error || 'OAuth token exchange failed',
    );
  }

  const state = getState();
  state.accessToken = tokenData.access_token;
  if (tokenData.refresh_token) {
    state.refreshToken = tokenData.refresh_token;
  }
  state.tokenExpiresAt =
    Date.now() + Math.max(60, Number(tokenData.expires_in || 3600)) * 1000;
  state.syncError = null;
  state.rateLimitedUntil = 0;
  persistState(state);

  await discoverBusinessLocations();
}

async function refreshAccessToken(): Promise<string> {
  const state = getState();
  if (!state.refreshToken) {
    throw new Error('Google Business Profile authorization expired. Please reconnect.');
  }

  const clientId = process.env['GOOGLE_CLIENT_ID'] || '';
  const clientSecret = process.env['GOOGLE_CLIENT_SECRET'] || '';

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: state.refreshToken,
    }),
  });

  const data = (await resp.json()) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };

  if (!resp.ok || !data.access_token) {
    if (data.error === 'invalid_grant') {
      state.accessToken = null;
      state.refreshToken = null;
      state.tokenExpiresAt = 0;
      state.syncError =
        'Google Business Profile authorization was revoked or expired. Please reconnect.';
      persistState(state);
    }
    throw new Error(data.error_description || data.error || 'Token refresh failed');
  }

  state.accessToken = data.access_token;
  state.tokenExpiresAt =
    Date.now() + Math.max(60, Number(data.expires_in || 3600)) * 1000;
  persistState(state);
  return state.accessToken;
}

async function getValidAccessToken(forceRefresh = false): Promise<string> {
  const state = getState();
  if (
    !forceRefresh &&
    state.accessToken &&
    state.tokenExpiresAt - 60_000 > Date.now()
  ) {
    return state.accessToken;
  }
  return refreshAccessToken();
}

async function fetchGoogleApi(
  url: string,
  allowRetryOn401 = true,
): Promise<Response> {
  const token = await getValidAccessToken(false);
  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  if (resp.status === 401 && allowRetryOn401) {
    const freshToken = await getValidAccessToken(true);
    return fetch(url, {
      headers: {
        Authorization: `Bearer ${freshToken}`,
        Accept: 'application/json',
      },
    });
  }

  return resp;
}

export async function discoverBusinessLocations(): Promise<GbpLocationSummary[]> {
  const state = getState();
  const accountsResp = await fetchGoogleApi(
    'https://mybusinessaccountmanagement.googleapis.com/v1/accounts?pageSize=20',
  );

  if (!accountsResp.ok) {
    const errText = await safeReadGoogleError(accountsResp);
    state.syncError = errText;
    persistState(state);
    throw new Error(errText);
  }

  const accountsData = (await accountsResp.json()) as {
    accounts?: Array<{ name?: string; accountName?: string }>;
  };
  const accounts = Array.isArray(accountsData.accounts) ? accountsData.accounts : [];
  const discovered: GbpLocationSummary[] = [];

  for (const account of accounts.slice(0, 10)) {
    if (!account.name) continue;
    let nextLocPage: string | undefined;
    let locPage = 0;

    do {
      locPage += 1;
      const locParams = new URLSearchParams({
        readMask: 'name,title,storeCode,metadata',
        pageSize: '100',
      });
      if (nextLocPage) {
        locParams.set('pageToken', nextLocPage);
      }

      const locUrl =
        `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?${locParams.toString()}`;
      const locResp = await fetchGoogleApi(locUrl);
      if (!locResp.ok) {
        break;
      }
      const locData = (await locResp.json()) as {
        nextPageToken?: string;
        locations?: Array<{
          name?: string;
          title?: string;
          storeCode?: string;
          metadata?: {
            mapsUri?: string;
            newReviewUri?: string;
            placeId?: string;
          };
        }>;
      };

      for (const loc of locData.locations ?? []) {
        if (!loc.name) continue;
        discovered.push({
          name: toCanonicalV4LocationName(account.name, loc.name),
          title: loc.title || account.accountName || 'Google Business Profile',
          storeCode: loc.storeCode,
          mapsUri: sanitizeHttpUrl(loc.metadata?.mapsUri) ?? undefined,
          newReviewUri: sanitizeHttpUrl(loc.metadata?.newReviewUri) ?? undefined,
          placeId: loc.metadata?.placeId,
        });
      }
      nextLocPage = locData.nextPageToken;
    } while (nextLocPage && locPage < 5);
  }

  state.locations = discovered;

  const envPreferred = getEnvGbpLocationName();
  if (envPreferred) {
    state.selectedLocationName = envPreferred;
  } else if (
    !state.selectedLocationName ||
    !discovered.some((loc) => loc.name === state.selectedLocationName)
  ) {
    const brandMatch = discovered.find((loc) =>
      /gooin|faza/i.test(loc.title),
    );
    state.selectedLocationName = (brandMatch ?? discovered[0])?.name ?? null;
  }

  if (discovered.length === 0 && !envPreferred) {
    state.syncError =
      'No verified Google Business Profile locations were found on the connected account.';
  } else {
    state.syncError = null;
  }

  persistState(state);
  return discovered;
}

async function safeReadGoogleError(resp: Response): Promise<string> {
  if (resp.status === 429) {
    return 'Google API rate limit reached. Displaying cached reviews until cooldown ends.';
  }
  if (resp.status === 403) {
    return 'Google Business Profile API access is denied or not yet approved on this Cloud project.';
  }
  if (resp.status === 401) {
    return 'Google authorization expired. Please reconnect the business profile.';
  }
  try {
    const body = (await resp.json()) as { error?: { message?: string } };
    const msg = body?.error?.message;
    if (typeof msg === 'string' && msg.trim()) {
      return msg.slice(0, 220);
    }
  } catch {
    // Ignore JSON parse issues on non-JSON error responses
  }
  return `Google Business Profile API returned status ${resp.status}.`;
}

export async function selectBusinessLocation(locationName: string): Promise<void> {
  const state = getState();
  const match = state.locations.find((loc) => loc.name === locationName);
  if (!match) {
    throw new Error('Selected business location was not found.');
  }
  state.selectedLocationName = match.name;
  state.reviews = [];
  state.averageRating = null;
  state.totalReviewCount = 0;
  state.lastSyncedAt = null;
  state.syncError = null;
  persistState(state);
  await syncGoogleReviews({ force: true });
}

export async function syncGoogleReviews(options?: { force?: boolean }): Promise<void> {
  const state = getState();
  if (!isConnected()) return;

  if (globalSyncStore.__gbpInFlightSync) {
    return globalSyncStore.__gbpInFlightSync;
  }

  const now = Date.now();
  if (state.rateLimitedUntil > now) {
    return;
  }

  if (
    options?.force &&
    state.lastAttemptAt &&
    now - state.lastAttemptAt < MANUAL_SYNC_COOLDOWN_MS &&
    state.lastSyncedAt
  ) {
    return;
  }

  if (
    !options?.force &&
    state.lastSyncedAt &&
    now - state.lastSyncedAt < SYNC_INTERVAL_MS
  ) {
    return;
  }

  const task = (async () => {
    state.lastAttemptAt = Date.now();
    try {
      if (state.locations.length === 0 || !state.selectedLocationName) {
        await discoverBusinessLocations();
      }
      const location = getSelectedLocation();
      if (!location) {
        return;
      }

      const collected: NormalizedGoogleReview[] = [];
      let nextPageToken: string | undefined;
      let apiAverageRating: number | null = null;
      let apiTotalCount: number | null = null;
      let page = 0;

      do {
        page += 1;
        const params = new URLSearchParams({
          pageSize: '50',
          orderBy: 'updateTime desc',
        });
        if (nextPageToken) {
          params.set('pageToken', nextPageToken);
        }

        const url = `https://mybusiness.googleapis.com/v4/${location.name}/reviews?${params.toString()}`;
        const resp = await fetchGoogleApi(url);

        if (resp.status === 429) {
          const retryAfterSec = Number(resp.headers.get('retry-after') || '120');
          const backoffMs = Math.min(Math.max(retryAfterSec, 30), 600) * 1000;
          state.rateLimitedUntil = Date.now() + backoffMs;
          state.syncError = await safeReadGoogleError(resp);
          persistState(state);
          return;
        }

        if (!resp.ok) {
          state.syncError = await safeReadGoogleError(resp);
          persistState(state);
          return;
        }

        const data = (await resp.json()) as {
          averageRating?: number;
          totalReviewCount?: number;
          nextPageToken?: string;
          reviews?: Array<{
            reviewId?: string;
            name?: string;
            reviewer?: {
              displayName?: string;
              profilePhotoUrl?: string;
              isAnonymous?: boolean;
            };
            starRating?: string | number;
            comment?: string;
            createTime?: string;
            updateTime?: string;
            reviewReply?: {
              comment?: string;
              updateTime?: string;
            };
          }>;
        };

        if (typeof data.averageRating === 'number') {
          apiAverageRating = data.averageRating;
        }
        if (typeof data.totalReviewCount === 'number') {
          apiTotalCount = data.totalReviewCount;
        }

        for (const item of data.reviews ?? []) {
          const starRating = parseStarRating(item.starRating);
          if (starRating < 1) continue;
          const replyComment =
            typeof item.reviewReply?.comment === 'string'
              ? item.reviewReply.comment.trim()
              : '';
          collected.push({
            reviewId: item.reviewId || item.name || `${collected.length}`,
            reviewerName:
              item.reviewer?.isAnonymous || !item.reviewer?.displayName
                ? 'Google User'
                : item.reviewer.displayName,
            reviewerPhotoUrl: sanitizeHttpUrl(item.reviewer?.profilePhotoUrl),
            isAnonymous: Boolean(item.reviewer?.isAnonymous),
            starRating,
            comment: typeof item.comment === 'string' ? item.comment.trim() : '',
            createTime: item.createTime ?? null,
            updateTime: item.updateTime ?? item.createTime ?? null,
            reviewReply: replyComment
              ? {
                  comment: replyComment,
                  updateTime: item.reviewReply?.updateTime ?? null,
                }
              : null,
          });
        }

        nextPageToken = data.nextPageToken;
      } while (nextPageToken && page < 10);

      const computedTotal = apiTotalCount ?? collected.length;
      let computedAverage: number | null = apiAverageRating;
      if (computedAverage === null && collected.length > 0) {
        const sum = collected.reduce((acc, r) => acc + r.starRating, 0);
        computedAverage = Number((sum / collected.length).toFixed(1));
      }

      state.reviews = collected;
      state.averageRating = computedAverage;
      state.totalReviewCount = computedTotal;
      state.lastSyncedAt = Date.now();
      state.rateLimitedUntil = 0;
      state.syncError = null;
      persistState(state);
    } catch (err) {
      state.syncError =
        err instanceof Error ? err.message : 'Failed to synchronize Google reviews.';
      persistState(state);
    } finally {
      globalSyncStore.__gbpInFlightSync = null;
    }
  })();

  globalSyncStore.__gbpInFlightSync = task;
  return task;
}

export function disconnectGoogleBusiness(): void {
  const fresh = createEmptyState();
  globalSyncStore.__gbpState = fresh;
  try {
    if (fs.existsSync(CACHE_FILE)) {
      fs.unlinkSync(CACHE_FILE);
    }
  } catch (err) {
    console.warn('Unable to delete GBP cache file:', err);
  }
}

export function startBackgroundReviewSync(): void {
  if (globalSyncStore.__gbpSyncIntervalStarted) return;
  globalSyncStore.__gbpSyncIntervalStarted = true;

  const timer = setInterval(() => {
    if (isConnected()) {
      void syncGoogleReviews({ force: false });
    }
  }, SYNC_INTERVAL_MS);

  if (typeof timer.unref === 'function') {
    timer.unref();
  }
}

export function getAuthStatusPayload(isOwner: boolean) {
  const state = getState();
  const location = getSelectedLocation();
  return {
    configured: isOAuthConfigured(),
    envChecklist: {
      clientId: Boolean(process.env['GOOGLE_CLIENT_ID']),
      clientSecret: Boolean(process.env['GOOGLE_CLIENT_SECRET']),
      locationName: Boolean(getEnvGbpLocationName()),
    },
    connected: isConnected(),
    hasRefreshToken: isOwner ? Boolean(state.refreshToken) : undefined,
    isOwner,
    businessTitle: location?.title ?? null,
    selectedLocationName: isOwner ? (location?.name ?? state.selectedLocationName) : null,
    locations: isOwner ? state.locations : [],
    lastSyncedAt: state.lastSyncedAt
      ? new Date(state.lastSyncedAt).toISOString()
      : null,
    syncIntervalSeconds: SYNC_INTERVAL_MS / 1000,
    syncError: state.syncError,
  };
}

export function isPlacesFallbackConfigured(): boolean {
  return Boolean(
    process.env['GOOGLE_PLACES_API_KEY']?.trim() &&
      process.env['GOOGLE_PLACE_ID']?.trim(),
  );
}

function getPlacesFallbackCache(): PlacesFallbackCache {
  if (!globalSyncStore.__placesFallbackCache) {
    globalSyncStore.__placesFallbackCache = {
      placeId: null,
      businessTitle: null,
      averageRating: null,
      totalReviewCount: 0,
      mapsUri: null,
      reviews: [],
      lastSyncedAt: null,
      syncError: null,
    };
  }
  return globalSyncStore.__placesFallbackCache;
}

async function syncPlacesFallbackReviews(force = false): Promise<void> {
  const apiKey = process.env['GOOGLE_PLACES_API_KEY']?.trim();
  const placeId = process.env['GOOGLE_PLACE_ID']?.trim();
  if (!apiKey || !placeId) return;

  const cache = getPlacesFallbackCache();
  if (
    !force &&
    cache.placeId === placeId &&
    cache.lastSyncedAt &&
    Date.now() - cache.lastSyncedAt < SYNC_INTERVAL_MS
  ) {
    return;
  }

  if (globalSyncStore.__placesInFlightSync) {
    return globalSyncStore.__placesInFlightSync;
  }

  const task = (async () => {
    try {
      const resp = await fetch(
        `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
        {
          headers: {
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask':
              'displayName,rating,userRatingCount,googleMapsUri,reviews',
            Accept: 'application/json',
          },
        },
      );

      if (!resp.ok) {
        cache.placeId = placeId;
        cache.syncError =
          resp.status === 429
            ? 'Google Places rate limit reached. Showing cached reviews.'
            : `Google Places API returned status ${resp.status}.`;
        return;
      }

      const data = (await resp.json()) as {
        displayName?: { text?: string };
        rating?: number;
        userRatingCount?: number;
        googleMapsUri?: string;
        reviews?: Array<{
          name?: string;
          rating?: number;
          text?: { text?: string };
          originalText?: { text?: string };
          publishTime?: string;
          authorAttribution?: {
            displayName?: string;
            photoUri?: string;
          };
        }>;
      };

      const normalized: NormalizedGoogleReview[] = (data.reviews ?? [])
        .map((item, idx): NormalizedGoogleReview | null => {
          const stars = parseStarRating(item.rating);
          if (stars < 1) return null;
          const commentText =
            item.text?.text?.trim() || item.originalText?.text?.trim() || '';
          return {
            reviewId: item.name || `places-${idx}`,
            reviewerName:
              item.authorAttribution?.displayName?.trim() || 'Google User',
            reviewerPhotoUrl: sanitizeHttpUrl(item.authorAttribution?.photoUri),
            isAnonymous: !item.authorAttribution?.displayName,
            starRating: stars,
            comment: commentText,
            createTime: item.publishTime ?? null,
            updateTime: item.publishTime ?? null,
            reviewReply: null,
          };
        })
        .filter((item): item is NormalizedGoogleReview => item !== null);

      cache.placeId = placeId;
      cache.businessTitle =
        data.displayName?.text?.trim() || 'GOOIN INDIA PVT. LTD. · FAZA Player';
      cache.averageRating =
        typeof data.rating === 'number' ? data.rating : null;
      cache.totalReviewCount =
        typeof data.userRatingCount === 'number'
          ? data.userRatingCount
          : normalized.length;
      cache.mapsUri = sanitizeHttpUrl(data.googleMapsUri);
      cache.reviews = normalized;
      cache.lastSyncedAt = Date.now();
      cache.syncError = null;
    } catch {
      cache.placeId = placeId;
      cache.syncError = 'Unable to reach Google Places API right now.';
    } finally {
      globalSyncStore.__placesInFlightSync = null;
    }
  })();

  globalSyncStore.__placesInFlightSync = task;
  return task;
}

export async function syncAllReviewSources(force = false): Promise<void> {
  if (isConnected()) {
    await syncGoogleReviews({ force });
    return;
  }
  if (isPlacesFallbackConfigured()) {
    await syncPlacesFallbackReviews(force);
  }
}

export async function getPublicReviewsPayload(autoRefreshIfStale = true) {
  const state = getState();
  const connected = isConnected();

  if (connected) {
    if (
      autoRefreshIfStale &&
      (!state.lastSyncedAt || Date.now() - state.lastSyncedAt >= SYNC_INTERVAL_MS)
    ) {
      await syncGoogleReviews({ force: false });
    }

    const location = getSelectedLocation();
    const now = Date.now();
    let syncStatus: SyncStatus = 'idle';
    if (globalSyncStore.__gbpInFlightSync) {
      syncStatus = 'syncing';
    } else if (state.rateLimitedUntil > now) {
      syncStatus = 'rate_limited';
    } else if (state.syncError) {
      syncStatus = 'error';
    } else if (state.lastSyncedAt) {
      syncStatus = 'synced';
    }

    return {
      configured: isOAuthConfigured(),
      placesFallbackConfigured: isPlacesFallbackConfigured(),
      reviewSource: 'gbp' as const,
      connected: true,
      businessTitle: location?.title ?? 'GOOIN INDIA PVT. LTD. · FAZA Player',
      averageRating: state.averageRating,
      totalReviewCount: state.totalReviewCount,
      reviews: state.reviews,
      lastSyncedAt: state.lastSyncedAt
        ? new Date(state.lastSyncedAt).toISOString()
        : null,
      syncIntervalSeconds: SYNC_INTERVAL_MS / 1000,
      syncStatus,
      syncError: state.syncError,
      writeReviewUrl: DEFAULT_GOOGLE_REVIEW_URL,
      readAllReviewsUrl:
        location?.mapsUri || location?.newReviewUri || DEFAULT_GOOGLE_REVIEW_URL,
    };
  }

  if (isPlacesFallbackConfigured()) {
    if (autoRefreshIfStale) {
      await syncPlacesFallbackReviews(false);
    }
    const cache = getPlacesFallbackCache();
    const hasPlacesReviews = cache.reviews.length > 0 || cache.totalReviewCount > 0;
    return {
      configured: isOAuthConfigured(),
      placesFallbackConfigured: true,
      reviewSource: 'places' as const,
      connected: hasPlacesReviews || Boolean(cache.lastSyncedAt),
      businessTitle: cache.businessTitle ?? 'GOOIN INDIA PVT. LTD. · FAZA Player',
      averageRating: cache.averageRating,
      totalReviewCount: cache.totalReviewCount,
      reviews: cache.reviews,
      lastSyncedAt: cache.lastSyncedAt
        ? new Date(cache.lastSyncedAt).toISOString()
        : null,
      syncIntervalSeconds: SYNC_INTERVAL_MS / 1000,
      syncStatus: cache.syncError
        ? ('error' as const)
        : cache.lastSyncedAt
        ? ('synced' as const)
        : ('idle' as const),
      syncError: cache.syncError,
      writeReviewUrl: DEFAULT_GOOGLE_REVIEW_URL,
      readAllReviewsUrl: cache.mapsUri || DEFAULT_GOOGLE_REVIEW_URL,
    };
  }

  return {
    configured: isOAuthConfigured(),
    placesFallbackConfigured: false,
    reviewSource: 'none' as const,
    connected: false,
    businessTitle: 'GOOIN INDIA PVT. LTD. · FAZA Player',
    averageRating: null,
    totalReviewCount: 0,
    reviews: [] as NormalizedGoogleReview[],
    lastSyncedAt: null,
    syncIntervalSeconds: SYNC_INTERVAL_MS / 1000,
    syncStatus: 'disconnected' as const,
    syncError: null,
    writeReviewUrl: DEFAULT_GOOGLE_REVIEW_URL,
    readAllReviewsUrl: DEFAULT_GOOGLE_REVIEW_URL,
  };
}
