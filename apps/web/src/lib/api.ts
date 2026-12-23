const API_BASE_URL = "/api";

let csrfToken: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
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
    throw new Error(`HTTP ${res.status}: ${text}`);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  getHealth: () => request<HealthResponse>("/health"),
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
};
