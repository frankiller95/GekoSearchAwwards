// En producción el frontend y la API comparten dominio, así que basta con "/api".
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "/api").replace(/\/$/, "");

export type Winner = {
  nominee_id: number;
  name: string;
  photo_url: string | null;
  total_votes: number;
  revealed_at: string;
};

/** Estado controlado desde /control-maestro. */
export type VotingStatus = "hidden" | "open" | "closed";

export type CategorySummary = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  voting_status: VotingStatus;
  nominees_count: number;
  has_voted: boolean;
  winner: Winner | null;
  nominees: Pick<Nominee, "id" | "name" | "photo_url">[];
};

export type Nominee = {
  id: number;
  name: string;
  description: string | null;
  photo_url: string | null;
};

export type CategoryDetail = Omit<CategorySummary, "nominees_count" | "nominees"> & {
  voted_nominee_id: number | null;
  nominees: Nominee[];
};

export type AdminResult = {
  id: number;
  name: string;
  slug: string;
  total_votes: number;
  winner_nominee_id: number | null;
  nominees: { id: number; name: string; votes: number }[];
};

export type MasterControlCategory = {
  id: number;
  name: string;
  slug: string;
  voting_status: VotingStatus;
  nominees_count: number;
  votes_count: number;
  /** El primer lugar se definió por desempate. */
  tie_break: boolean;
  /** Ordenados del primer al último lugar. */
  nominees: { id: number; name: string; photo_url: string | null; position: number; votes: number; percent: number }[];
};

export type PublicWinner = {
  category: { id: number; name: string; slug: string };
  nominee: { id: number; name: string; photo_url: string | null };
  total_votes: number;
  revealed_at: string;
};

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
    cache: "no-store",
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(body?.message ?? "Ocurrió un error inesperado.", res.status);
  }

  return body as T;
}

/** Ícono decorativo por categoría mientras no haya imágenes reales. */
export const categoryEmoji: Record<string, string> = {
  "risa-del-ano": "😂",
  "vejiga-inquieta": "🚻",
  "apetito-voraz": "🍔",
  "salud-de-cristal": "🩹",
  "espiritu-protector": "😇",
};

/** Año de la edición (fijo para que la página se pueda prerenderizar). */
export const EDITION = process.env.NEXT_PUBLIC_AWARDS_EDITION ?? "2026";
