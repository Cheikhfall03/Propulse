import { toast } from "sonner";
import type {
  Profile,
  Message,
  Opportunity,
  WorkExperience,
  Education,
  Certification,
  Language,
  InterviewSessionMeta,
  TaskStatusResponse,
} from "./types";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getHeaders(includeContentType = true): HeadersInit {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {};
  if (includeContentType) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Token ${token}`;
  return headers;
}

/** Lève une erreur typée et affiche un toast. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.ok) return res.json() as Promise<T>;

  let message = `Erreur ${res.status}`;
  try {
    const body = await res.json();
    message = body.error ?? body.detail ?? body.non_field_errors?.[0] ?? message;
  } catch {
    // corps non-JSON
  }

  // Affichage automatique du toast d'erreur
  toast.error(message);
  throw new ApiError(res.status, message);
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function login(credentials: {
  username: string;
  password: string;
}): Promise<{ token: string }> {
  const res = await fetch(`${BASE_URL}/login/`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(credentials),
  });
  return handleResponse(res);
}

export async function signup(userData: {
  username:   string;
  password:   string;
  email?:     string;
  first_name?: string;
  last_name?:  string;
}): Promise<{ token: string; profile_id: number }> {
  const res = await fetch(`${BASE_URL}/projects/signup/`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(userData),
  });
  return handleResponse(res);
}

export function logout(): void {
  localStorage.removeItem("token");
}

export async function passwordResetRequest(email: string): Promise<{ status: string }> {
  const res = await fetch(`${BASE_URL}/projects/password-reset/`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ email }),
  });
  return handleResponse(res);
}

export async function changePassword(
  oldPassword: string,
  newPassword: string,
): Promise<{ status: string; token: string }> {
  const res = await fetch(`${BASE_URL}/projects/change-password/`, {
    method:  "POST",
    headers: getHeaders(),
    body:    JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
  });
  return handleResponse(res);
}

// ─── Profil ───────────────────────────────────────────────────────────────────

export async function fetchCurrentProfile(): Promise<Profile> {
  const res = await fetch(`${BASE_URL}/projects/me/`, { headers: getHeaders() });
  return handleResponse(res);
}

export async function fetchProfile(profileId: number): Promise<Profile> {
  const res = await fetch(`${BASE_URL}/projects/profile/${profileId}/`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
}

export async function updateProfile(
  profileId: number,
  data: Partial<Pick<Profile, "full_name" | "headline" | "story" | "values" | "aspirations" | "skills_context">>,
): Promise<Profile> {
  const res = await fetch(`${BASE_URL}/projects/profile/${profileId}/`, {
    method:  "PATCH",
    headers: getHeaders(),
    body:    JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function translateSkills(
  profileId: number,
): Promise<{ status: string; headline: string; translated_skills: Record<string, string> }> {
  const res = await fetch(`${BASE_URL}/projects/profile/${profileId}/translate/`, {
    method:  "POST",
    headers: getHeaders(),
  });
  return handleResponse(res);
}

export async function updateOpportunityStatus(
  opportunityId: number,
  status: Opportunity["status"],
): Promise<{ status: string; new_status: string }> {
  const res = await fetch(`${BASE_URL}/projects/opportunity/${opportunityId}/status/`, {
    method:  "PATCH",
    headers: getHeaders(),
    body:    JSON.stringify({ status }),
  });
  return handleResponse(res);
}

export async function exportCV(): Promise<Blob> {
  const res = await fetch(`${BASE_URL}/projects/export-cv/`, {
    headers: getHeaders(false),
  });
  if (!res.ok) {
    let message = "Erreur lors de la génération du CV.";
    try {
      const body = await res.json();
      message = body.error ?? body.detail ?? message;
    } catch {
      // corps non-JSON
    }
    toast.error(message);
    throw new ApiError(res.status, message);
  }
  return res.blob();
}

export async function addMilestone(data: {
  title:        string;
  description?: string;
  due_date?:    string;
}): Promise<unknown> {
  const res = await fetch(`${BASE_URL}/projects/add-milestone/`, {
    method:  "POST",
    headers: getHeaders(),
    body:    JSON.stringify(data),
  });
  return handleResponse(res);
}

// ─── Sections CV ─────────────────────────────────────────────────────────────

async function cvPost<T>(path: string, data: Partial<Record<string, unknown>>): Promise<T> {
  const res = await fetch(`${BASE_URL}/projects/${path}`, {
    method: "POST", headers: getHeaders(), body: JSON.stringify(data),
  });
  return handleResponse(res);
}
async function cvPatch<T>(path: string, id: number, data: Partial<T>): Promise<T> {
  const res = await fetch(`${BASE_URL}/projects/${path}${id}/`, {
    method: "PATCH", headers: getHeaders(), body: JSON.stringify(data),
  });
  return handleResponse(res);
}
async function cvDelete(path: string, id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/projects/${path}${id}/`, {
    method: "DELETE", headers: getHeaders(),
  });
  if (!res.ok && res.status !== 204) await handleResponse(res);
}

export const createWorkExperience  = (d: Partial<WorkExperience>) => cvPost<WorkExperience>("work-experience/", d);
export const updateWorkExperience  = (id: number, d: Partial<WorkExperience>) => cvPatch<WorkExperience>("work-experience/", id, d);
export const deleteWorkExperience  = (id: number) => cvDelete("work-experience/", id);

export const createEducation  = (d: Partial<Education>) => cvPost<Education>("education/", d);
export const updateEducation  = (id: number, d: Partial<Education>) => cvPatch<Education>("education/", id, d);
export const deleteEducation  = (id: number) => cvDelete("education/", id);

export const createCertification  = (d: Partial<Certification>) => cvPost<Certification>("certification/", d);
export const updateCertification  = (id: number, d: Partial<Certification>) => cvPatch<Certification>("certification/", id, d);
export const deleteCertification  = (id: number) => cvDelete("certification/", id);

export const createLanguage  = (d: Partial<Language>) => cvPost<Language>("language/", d);
export const updateLanguage  = (id: number, d: Partial<Language>) => cvPatch<Language>("language/", id, d);
export const deleteLanguage  = (id: number) => cvDelete("language/", id);

// ─── Scout Agent (Celery + polling) ──────────────────────────────────────────

export async function searchJobs(): Promise<{ status: string; task_id: string }> {
  const res = await fetch(`${BASE_URL}/agents/search-jobs/`, {
    method:  "POST",
    headers: getHeaders(),
  });
  return handleResponse(res);
}

export async function getTaskStatus(taskId: string): Promise<TaskStatusResponse> {
  const res = await fetch(`${BASE_URL}/agents/task-status/${taskId}/`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
}

/**
 * Lance la recherche et poll toutes les 3 secondes jusqu'à SUCCESS/FAILURE.
 * Appelle onProgress à chaque tick avec le statut courant.
 */
export async function searchJobsWithPolling(
  onProgress: (status: TaskStatusResponse["status"]) => void,
  maxWaitMs = 180_000,
): Promise<TaskStatusResponse> {
  const { task_id } = await searchJobs();
  const deadline    = Date.now() + maxWaitMs;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 3000));
    const result = await getTaskStatus(task_id);
    onProgress(result.status);
    if (result.status === "SUCCESS" || result.status === "FAILURE") return result;
  }
  throw new ApiError(408, "La recherche a pris trop de temps. Réessayez dans quelques instants.");
}

// ─── Simulateur d'entretien ───────────────────────────────────────────────────

export async function chatWithInterviewer(
  history:    Message[],
  sessionId?: number,
): Promise<{ response: string; session_id: number; messages: Message[] }> {
  const lastUser = history.findLast?.((m) => m.role === "user");
  const res = await fetch(`${BASE_URL}/agents/interview-chat/`, {
    method:  "POST",
    headers: getHeaders(),
    body:    JSON.stringify({
      session_id: sessionId ?? null,
      message:    lastUser?.content ?? "",
    }),
  });
  return handleResponse(res);
}

export async function listInterviewSessions(): Promise<InterviewSessionMeta[]> {
  const res = await fetch(`${BASE_URL}/agents/interview-sessions/`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
}

export async function deleteInterviewSession(sessionId: number): Promise<{ status: string }> {
  const res = await fetch(`${BASE_URL}/agents/interview-sessions/${sessionId}/`, {
    method:  "DELETE",
    headers: getHeaders(),
  });
  return handleResponse(res);
}
