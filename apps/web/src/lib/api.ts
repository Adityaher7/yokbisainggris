const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  import.meta.env.VITE_API_URL ??
  "http://192.168.0.2:8000";

export class ApiError extends Error {
  status: number;
  code: string;
  requestId?: string;

  constructor(status: number, code: string, message: string, requestId?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

let onUnauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorizedHandler = handler;
}
const CSRF_STORAGE_KEY = "ybi_csrf_token";

let csrfToken: string | null =
  typeof window !== "undefined" ? window.sessionStorage.getItem(CSRF_STORAGE_KEY) : null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
  if (typeof window !== "undefined") {
    if (token) {
      window.sessionStorage.setItem(CSRF_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(CSRF_STORAGE_KEY);
    }
  }
}

export interface HealthResponse {
  status: string;
}

export interface AuthUser {
  id: string;
  email_normalized: string;
  status: string;
  created_at: string;
}

export interface LoginResponse {
  user: AuthUser;
  csrf_token: string;
}

export interface Profile {
  user_id: string;
  display_name: string | null;
  timezone: string;
  native_mode_enabled: boolean;
  profile_visibility: string;
  presence_enabled: boolean;
  leaderboard_opt_in: boolean;
  version: number;
}

export interface UpdateProfilePayload {
  display_name?: string;
  native_mode_enabled?: boolean;
  leaderboard_opt_in?: boolean;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  level: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  slug: string;
  title: string;
  content: string;
  xp_reward: number;
  sort_order: number;
  created_at: string;
}

export interface ProgressSummary {
  completed_lessons: number;
  total_xp: number;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  display_name: string;
  total_xp: number;
  completed_lessons: number;
}

export interface Invitation {
  id: string;
  intended_email: string | null;
  role_ceiling: string;
  expires_at: string;
  max_uses: number;
  use_count: number;
  revoked_at: string | null;
  created_at: string;
}

export interface CreateInvitationPayload {
  intended_email?: string | null;
  role_ceiling?: string;
  expires_in_hours?: number;
  max_uses?: number;
}

export interface CreateInvitationResponse {
  invitation: Invitation;
  token: string;
}

export interface ValidateInvitationResponse {
  valid: boolean;
  role_ceiling: string | null;
  expires_at: string | null;
  remaining_uses: number | null;
}

export interface RedeemInvitationResponse {
  invitation_id: string;
  user_id: string;
  redeemed_at: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (csrfToken && options.method && options.method !== "GET") {
    headers.set("X-CSRF-Token", csrfToken);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    const text = await res.text();
    let code = "http_error";
    let message = `Permintaan gagal (${res.status}).`;
    let requestId: string | undefined;

    try {
      const parsed = JSON.parse(text);
      const err = parsed?.error ?? parsed;
      code = err?.code ?? code;
      message = err?.message ?? message;
      requestId = parsed?.request_id ?? err?.request_id;
    } catch {
      if (text) message = text;
    }

    if (res.status === 401) {
      setCsrfToken(null);
      onUnauthorizedHandler?.();
      throw new ApiError(
        401,
        code,
        "Sesi kamu sudah berakhir atau belum terautentikasi. Silakan login ulang.",
        requestId,
      );
    }

    throw new ApiError(res.status, code, message, requestId);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}


export interface ConsentRecord {
  id: string;
  consent_type: string;
  policy_version: string;
  status: string;
  source: string | null;
  reason: string | null;
  granted_at: string;
  revoked_at: string | null;
}

export interface GrantConsentPayload {
  consent_type: string;
  policy_version: string;
  source?: string | null;
  reason?: string | null;
}

export interface PlacementAttempt {
  id: string;
  score: number;
  total_questions: number;
  cefr_level: string;
  answers: Record<string, unknown> | null;
  completed_at: string;
}

export interface SubmitPlacementPayload {
  score: number;
  total_questions: number;
  answers?: Record<string, unknown> | null;
}

export interface SrsCard {
  id: string;
  front_text: string;
  back_text: string;
  context_note: string | null;
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  due_at: string;
  last_reviewed_at: string | null;
  created_at: string;
}

export interface CreateSrsCardPayload {
  front_text: string;
  back_text: string;
  context_note?: string | null;
}


export interface AiTutorSession {
  id: string;
  title: string;
  cefr_level: string;
  created_at: string;
}

export interface CreateAiTutorSessionPayload {
  title?: string;
  cefr_level?: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
}

export interface AiTutorMessage {
  id: string;
  session_id: string;
  role: "user" | "assistant" | string;
  content: string;
  created_at: string;
}

export interface AiTutorTurnResponse {
  user_message: AiTutorMessage;
  assistant_message: AiTutorMessage;
}

export const api = {
  getHealth: () => request<HealthResponse>("/health"),
  register: async (email: string, password: string, displayName: string) => {
    const data = await request<LoginResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
        display_name: displayName,
      }),
    });
    setCsrfToken(data.csrf_token);
    return data;
  },
  login: async (email: string, password: string) => {
    const data = await request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setCsrfToken(data.csrf_token);
    return data;
  },
  logout: async () => {
    await request<void>("/auth/logout", { method: "POST" });
    setCsrfToken(null);
  },
  getMe: () => request<AuthUser>("/auth/me"),
  getProfile: () => request<Profile>("/profile"),
  updateProfile: (payload: UpdateProfilePayload) =>
    request<Profile>("/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getCourses: () => request<Course[]>("/learning/courses"),
  getLessons: (courseId: string) =>
    request<Lesson[]>(`/learning/courses/${courseId}/lessons`),
  completeLesson: (lessonId: string, score: number) =>
    request(`/learning/lessons/${lessonId}/complete`, {
      method: "POST",
      body: JSON.stringify({ score }),
    }),
  getProgressSummary: () => request<ProgressSummary>("/learning/progress/summary"),
  getLeaderboard: () => request<LeaderboardEntry[]>("/learning/leaderboard"),
  getInvitations: () => request<Invitation[]>("/invitations"),
  createInvitation: (payload: CreateInvitationPayload) =>
    request<CreateInvitationResponse>("/invitations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  validateInvitation: (token: string, email?: string) =>
    request<ValidateInvitationResponse>("/invitations/validate", {
      method: "POST",
      body: JSON.stringify({ token, email: email || null }),
    }),
  redeemInvitation: (token: string) =>
    request<RedeemInvitationResponse>("/invitations/redeem", {
      method: "POST",
      body: JSON.stringify({ token }),
    }),
  revokeInvitation: (invitationId: string) =>
    request<Invitation>(`/invitations/${invitationId}/revoke`, {
      method: "POST",
    }),
  getConsents: () => request<ConsentRecord[]>("/consents"),
  grantConsent: (payload: GrantConsentPayload) =>
    request<ConsentRecord>("/consents", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  revokeConsent: (consentId: string, reason?: string) =>
    request<ConsentRecord>(`/consents/${consentId}/revoke`, {
      method: "POST",
      body: JSON.stringify({ reason: reason ?? null }),
    }),
  getPlacementHistory: () => request<PlacementAttempt[]>("/placement/history"),
  submitPlacement: (payload: SubmitPlacementPayload) =>
    request<PlacementAttempt>("/placement/submit", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getSrsCards: (dueOnly = false) =>
    request<SrsCard[]>(`/srs/cards${dueOnly ? "?due_only=true" : ""}`),
  createSrsCard: (payload: CreateSrsCardPayload) =>
    request<SrsCard>("/srs/cards", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  reviewSrsCard: (cardId: string, quality: number) =>
    request<SrsCard>(`/srs/cards/${cardId}/review`, {
      method: "POST",
      body: JSON.stringify({ quality }),
    }),
  getAiTutorSessions: () => request<AiTutorSession[]>("/ai-tutor/sessions"),
  createAiTutorSession: (payload: CreateAiTutorSessionPayload) =>
    request<AiTutorSession>("/ai-tutor/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getAiTutorMessages: (sessionId: string) =>
    request<AiTutorMessage[]>(`/ai-tutor/sessions/${sessionId}/messages`),
  sendAiTutorMessage: (sessionId: string, content: string) =>
    request<AiTutorTurnResponse>(`/ai-tutor/sessions/${sessionId}/messages`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),
};



