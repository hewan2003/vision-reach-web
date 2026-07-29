export type AuthScreen = "login" | "signup" | "app";
export type Tab = "home" | "scan" | "history" | "profile";
export type ProfileView = "main" | "about";
export type AppState = "idle" | "uploading" | "analyzing" | "result";
export type ScanType = "dr" | "glaucoma";

export type ExamQuality = "good" | "adequate" | "poor";

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  avatar: string;
}

export interface DrAssessment {
  score: number;       // 0–4
  prediction: string;  // "No DR" | "Mild DR" | etc.
  confidence: number;  // 0–1
}

export interface GlcAssessment {
  score: number;       // 0 or 1
  prediction: string;  // "No Glaucoma" | "Glaucoma"
  confidence: number;  // 0–1
}

export interface AnalysisResult {
  predictionId?: string; // id of the persisted `predictions` row, used to lazily refetch the report
  patientId: string;
  examDate: string;
  examQuality: ExamQuality;
  outcome: string;
  recommendation: string;
  dr?: DrAssessment;
  glc?: GlcAssessment;
  reportUrl?: string; // data: URI (application/pdf;base64,...) returned by the backend
}
