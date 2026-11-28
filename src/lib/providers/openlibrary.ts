/**
 * Open Library External Catalogue Provider
 *
 * Server-only module for fetching and mapping novels
 * from the Open Library Search & Works APIs.
 */

import { MediaItem } from "@/types/media";
import {
  providerFetch,
  OpenLibraryNotFoundError,
  OpenLibraryUnavailableError,
} from "./http";
import {
  OPEN_LIBRARY_GENRE_SUBJECT_MAP,
  type DiscoverSortOption,
} from "@/lib/discover";

export { OpenLibraryNotFoundError, OpenLibraryUnavailableError };

if (typeof window !== "undefined") {
  throw new Error("openlibrary.ts may only be executed on the server.");
}

const OPEN_LIBRARY_BASE_URL = "https://openlibrary.org";
const COVERS_BASE_URL = "https://covers.openlibrary.org/b/id";

// Revalidation cache times
const LIST_REVALIDATE_SECONDS = 3600; // 1 hour for catalogue queries
const DETAIL_REVALIDATE_SECONDS = 86400; // 24 hours for title details

/**
 * Open Library Solr Document schema returned by search.json
 */
export interface OpenLibraryDoc {
  key: string; // e.g. "/works/OL45804W"
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  ratings_average?: number; // 1-5 scale on Open Library
  number_of_pages_median?: number;
  subject?: string[];
  edition_count?: number;
}

export interface OpenLibrarySearchResponse {
  numFound: number;
  start: number;
  docs: OpenLibraryDoc[];
}

export interface OpenLibraryWorkResponse {
  key: string;
  title: string;
  description?: string | { type?: string; value: string };
  covers?: number[];
  subjects?: string[];
}

/**
 * Builds the required User-Agent header from OPEN_LIBRARY_CONTACT_EMAIL.
 * Throws OpenLibraryUnavailableError if the environment variable is not configured.
 */
function getOpenLibraryHeaders(): Record<string, string> {
  const contactEmail = process.env.OPEN_LIBRARY_CONTACT_EMAIL?.trim();
  if (!contactEmail) {
    console.warn(
      "[Open Library] OPEN_LIBRARY_CONTACT_EMAIL environment variable is missing or empty."
    );
    throw new OpenLibraryUnavailableError(
      "Open Library is currently unavailable (missing contact configuration)"
    );
  }
  return {
    "User-Agent": `StoriList/1.0 (${contactEmail})`,
  };
}

/**
 * Best-effort family-friendly filter for Open Library crowdsourced subjects.
 * Open Library subjects are user-submitted tags, so this serves as a defensive
 * heuristic to exclude explicitly adult material.
 */
const ADULT_SUBJECT_TERMS = [
  "erotica",
  "erotic",
  "sexual",
  "sexuality",
  "adult",
  "pornography",
  "hentai",
  "mature",
] as const;

export function isFamilyFriendly(subjects?: string[]): boolean {
  if (!subjects || !Array.isArray(subjects) || subjects.length === 0) return true;
  for (const subject of subjects) {
    const lower = subject.toLowerCase();
    for (const term of ADULT_SUBJECT_TERMS) {
      const regex = new RegExp(`\\b${term}\\b`, "i");
      if (regex.test(lower)) {
        return false;
      }
    }
  }
  return true;
}

const SUBJECT_TO_GENRE_PATTERNS: { pattern: RegExp; genre: string }[] = [
  { pattern: /\b(romance|love stories)\b/i, genre: "Romance" },
  { pattern: /\b(fantasy|magic)\b/i, genre: "Fantasy" },
  { pattern: /\b(science fiction|sci-fi|science_fiction|space opera|cyberpunk)\b/i, genre: "Sci-Fi" },
  { pattern: /\b(mystery|detective|investigation|whodunit)\b/i, genre: "Mystery" },
  { pattern: /\b(horror|ghosts|vampires|paranormal)\b/i, genre: "Horror" },
  { pattern: /\b(thriller|suspense|espionage|psychological thriller)\b/i, genre: "Thriller" },
  { pattern: /\b(adventure|action and adventure)\b/i, genre: "Adventure" },
  { pattern: /\b(action)\b/i, genre: "Action" },
  { pattern: /\b(humor|comedy|satire|humorous)\b/i, genre: "Comedy" },
  { pattern: /\b(crime|true crime|criminals|heist)\b/i, genre: "Crime" },
  { pattern: /\b(drama|domestic fiction|family life)\b/i, genre: "Drama" },
  { pattern: /\b(family|juvenile|children's stories|siblings)\b/i, genre: "Family" },
  { pattern: /\b(war|world war|military)\b/i, genre: "War" },
  { pattern: /\b(western|cowboys|frontier)\b/i, genre: "Western" },
];

/**
 * Maps Open Library subjects into standard StoriList Discover genres.
 */
export function mapSubjectsToGenres(subjects?: string[]): string[] {
  if (!subjects || !Array.isArray(subjects)) return [];
  const matched = new Set<string>();
  for (const subject of subjects) {
    for (const { pattern, genre } of SUBJECT_TO_GENRE_PATTERNS) {
      if (pattern.test(subject)) {
        matched.add(genre);
      }
    }
  }
  return Array.from(matched).slice(0, 5);
}

/**
 * Maps an Open Library Solr doc to the canonical MediaItem structure.
 * Returns null if the doc is missing an OLID or contains adult subject tags.
 */
export function mapOpenLibraryDocToMedia(
  doc: OpenLibraryDoc,
  options?: { isDetail?: boolean; description?: string }
): MediaItem | null {
  const olidMatch = doc.key?.match(/^(\/works\/)?(OL\d+W)$/);
  if (!olidMatch) return null;
  const olid = olidMatch[2];

  if (!isFamilyFriendly(doc.subject)) {
    return null;
  }

  const creators = doc.author_name || [];
  const studio = creators[0] || "";

  // Open Library ratings_average is on a 5-point scale; normalize to 10-point scale
  const rating =
    typeof doc.ratings_average === "number" && doc.ratings_average > 0
      ? Math.min(10, Math.max(0, Math.round(doc.ratings_average * 2 * 10) / 10))
      : 0;

  const totalProgress =
    typeof doc.number_of_pages_median === "number" && doc.number_of_pages_median > 0
      ? doc.number_of_pages_median
      : null;

  const startYear =
    typeof doc.first_publish_year === "number" && doc.first_publish_year > 0
      ? doc.first_publish_year
      : 0;

  const posterSize = options?.isDetail ? "L" : "M";
  const poster = doc.cover_i ? `${COVERS_BASE_URL}/${doc.cover_i}-${posterSize}.jpg` : "";

  return {
    id: `ol-novel-${olid}`,
    title: doc.title || "Untitled",
    category: "Novels",
    format: "Novel",
    studio,
    creators,
    startYear,
    endYear: startYear > 0 ? startYear : null,
    rating,
    genres: mapSubjectsToGenres(doc.subject),
    poster,
    synopsis: options?.description || "",
    totalProgress,
    progressUnit: "pages",
    releaseStatus: "Completed",
    source: "openlibrary",
    externalId: olid,
    fetchedAt: new Date().toISOString(),
  };
}

export interface DiscoverOpenLibraryOptions {
  q?: string;
  genre?: string;
  sort?: DiscoverSortOption;
  page?: number;
  limit?: number;
}

export interface OpenLibraryCatalogueResult {
  items: MediaItem[];
  page: number;
  totalPages: number;
  totalResults: number;
  hasNext: boolean;
}

const SEARCH_FIELDS = [
  "key",
  "title",
  "author_name",
  "first_publish_year",
  "cover_i",
  "ratings_average",
  "number_of_pages_median",
  "subject",
  "edition_count",
].join(",");

/**
 * Fetches novel catalogue results from Open Library search.json.
 */
export async function discoverOpenLibraryCatalogue(
  options: DiscoverOpenLibraryOptions
): Promise<OpenLibraryCatalogueResult> {
  const page = Math.max(1, Math.min(500, options.page || 1));
  const limit = Math.max(1, Math.min(50, options.limit || 20));
  const query = options.q?.trim();
  const cleanQuery = query && query.length >= 3 ? query : undefined;
  const genre = options.genre;

  // Build Solr query string: restrict to fiction
  const queryParts: string[] = [];

  if (cleanQuery) {
    queryParts.push(cleanQuery);
  }

  queryParts.push("subject:fiction");

  if (genre && genre !== "All Genres" && OPEN_LIBRARY_GENRE_SUBJECT_MAP[genre]) {
    const subjectTerm = OPEN_LIBRARY_GENRE_SUBJECT_MAP[genre];
    queryParts.push(`subject:${subjectTerm}`);
  }

  const solrQuery = queryParts.join(" ");

  const params = new URLSearchParams({
    q: solrQuery,
    page: String(page),
    limit: String(limit),
    fields: SEARCH_FIELDS,
  });

  // Sort: when searching with a query, Open Library defaults to relevance.
  // When browsing without a query, map sorts to Open Library parameters.
  if (!cleanQuery) {
    const sort = options.sort || "popular";
    if (sort === "popular") {
      params.set("sort", "editions");
    } else if (sort === "rating") {
      params.set("sort", "rating");
    } else if (sort === "year-desc") {
      params.set("sort", "new");
    } else if (sort === "year-asc") {
      params.set("sort", "old");
    }
  }

  const headers = getOpenLibraryHeaders();
  const url = `${OPEN_LIBRARY_BASE_URL}/search.json?${params.toString()}`;

  const res = await providerFetch<OpenLibrarySearchResponse>({
    providerName: "Open Library",
    url,
    headers,
    revalidateSeconds: LIST_REVALIDATE_SECONDS,
    createUnavailableError: (msg, cause) => new OpenLibraryUnavailableError(msg, cause),
  });

  if (!res || !Array.isArray(res.docs)) {
    return {
      items: [],
      page,
      totalPages: 1,
      totalResults: 0,
      hasNext: false,
    };
  }

  const totalResults = typeof res.numFound === "number" ? res.numFound : 0;
  const totalPages = Math.min(500, Math.max(1, Math.ceil(totalResults / limit)));

  // If requested page is beyond total results, return empty items
  if ((page - 1) * limit >= totalResults && totalResults > 0) {
    return {
      items: [],
      page,
      totalPages,
      totalResults,
      hasNext: false,
    };
  }

  const items = res.docs
    .map((doc) => mapOpenLibraryDocToMedia(doc))
    .filter((item): item is MediaItem => Boolean(item));

  const hasNext = page < totalPages;

  return {
    items,
    page,
    totalPages,
    totalResults,
    hasNext,
  };
}

/**
 * Fetches work details for a specific OLID (e.g. "OL45804W").
 * Fetches search.json metadata and works/<OLID>.json description concurrently.
 */
export async function fetchOpenLibraryNovel(olid: string): Promise<MediaItem | null> {
  if (!/^OL\d+W$/.test(olid)) {
    return null;
  }

  const headers = getOpenLibraryHeaders();

  const searchUrl = `${OPEN_LIBRARY_BASE_URL}/search.json?q=key:/works/${olid}&fields=${SEARCH_FIELDS}&limit=1`;
  const workUrl = `${OPEN_LIBRARY_BASE_URL}/works/${olid}.json`;

  const [searchSettled, workSettled] = await Promise.allSettled([
    providerFetch<OpenLibrarySearchResponse>({
      providerName: "Open Library",
      url: searchUrl,
      headers,
      revalidateSeconds: DETAIL_REVALIDATE_SECONDS,
      createUnavailableError: (msg, cause) => new OpenLibraryUnavailableError(msg, cause),
    }),
    providerFetch<OpenLibraryWorkResponse>({
      providerName: "Open Library",
      url: workUrl,
      headers,
      revalidateSeconds: DETAIL_REVALIDATE_SECONDS,
      createUnavailableError: (msg, cause) => new OpenLibraryUnavailableError(msg, cause),
    }),
  ]);

  const searchRes = searchSettled.status === "fulfilled" ? searchSettled.value : null;
  const workRes = workSettled.status === "fulfilled" ? workSettled.value : null;

  // If search fetch failed with an unavailable error, re-throw so the error boundary can display
  if (searchSettled.status === "rejected") {
    throw searchSettled.reason;
  }

  const doc = searchRes?.docs?.[0];
  if (!doc) {
    return null;
  }

  let description = "";
  if (workRes?.description) {
    if (typeof workRes.description === "string") {
      description = workRes.description;
    } else if (
      typeof workRes.description === "object" &&
      typeof workRes.description.value === "string"
    ) {
      description = workRes.description.value;
    }
  }

  return mapOpenLibraryDocToMedia(doc, { isDetail: true, description });
}

/**
 * Fetches top popular novels for home featured showcase (cached 24h).
 */
export async function fetchOpenLibraryPopular(limit: number = 3): Promise<MediaItem[]> {
  try {
    const res = await discoverOpenLibraryCatalogue({
      sort: "popular",
      page: 1,
      limit,
    });
    return res.items.slice(0, limit);
  } catch (err) {
    console.warn("[Open Library] Failed to fetch popular showcase novels:", err);
    return [];
  }
}
