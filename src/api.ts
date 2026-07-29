import { Platform } from "react-native";
import { supabase } from "./supabase";
import { AnalysisResult, ScanType } from "./types";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

interface Assessment {
  class: number;
  label: string;
  confidence: number;
}

interface DrApiResponse {
  dr: Assessment;
  recommendation: string;
  report_base64: string;
  prediction_id: string | null;
}

interface GlaucomaApiResponse {
  glaucoma: Assessment;
  recommendation: string;
  report_base64: string;
  prediction_id: string | null;
}

async function buildFormData(imageUri: string): Promise<FormData> {
  const formData = new FormData();

  if (Platform.OS === "web") {
    // On web, imageUri is a blob: or data: URL — must fetch it as a real Blob
    const blobRes = await fetch(imageUri);
    const blob = await blobRes.blob();
    const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg") ?? "jpg";
    formData.append("file", blob, `retinal_scan.${ext}`);
  } else {
    // React Native: pass the object with uri — the RN fetch polyfill handles it
    const filename = imageUri.split("/").pop() || "retinal_scan.jpg";
    const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
    const mimeType =
      ext === "png" ? "image/png"
      : ext === "tiff" || ext === "tif" ? "image/tiff"
      : "image/jpeg";
    formData.append("file", { uri: imageUri, name: filename, type: mimeType } as any);
  }

  return formData;
}

async function postImage<T>(endpoint: string, imageUri: string): Promise<T> {
  const formData = await buildFormData(imageUri);

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    throw new Error("You must be signed in to run a scan.");
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      body: formData,
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
  } catch {
    throw new Error(
      `Could not reach the backend at ${API_BASE_URL}.\n\nMake sure the backend is running.`
    );
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Server returned ${res.status}${text ? `:\n${text}` : ""}`);
  }

  return res.json();
}

export async function predictImage(imageUri: string, scanType: ScanType): Promise<AnalysisResult> {
  const base = {
    patientId: `VR-${Date.now().toString().slice(-4)}`,
    examDate: new Date().toLocaleDateString("en-GB").replace(/\//g, "-"),
    examQuality: "good" as const,
  };

  if (scanType === "dr") {
    const { dr, recommendation, report_base64, prediction_id } = await postImage<DrApiResponse>("/predict/dr", imageUri);
    return {
      ...base,
      predictionId: prediction_id ?? undefined,
      outcome: dr.class > 0 ? "Diabetic Retinopathy detected." : "No DR detected.",
      recommendation,
      dr: { score: dr.class, prediction: dr.label, confidence: dr.confidence },
      reportUrl: `data:application/pdf;base64,${report_base64}`,
    };
  }

  const { glaucoma, recommendation, report_base64, prediction_id } = await postImage<GlaucomaApiResponse>("/predict/glaucoma", imageUri);
  return {
    ...base,
    predictionId: prediction_id ?? undefined,
    outcome: glaucoma.class === 1 ? "Glaucoma detected." : "No Glaucoma detected.",
    recommendation,
    glc: { score: glaucoma.class, prediction: glaucoma.label, confidence: glaucoma.confidence },
    reportUrl: `data:application/pdf;base64,${report_base64}`,
  };
}

// Lazily (re)fetches the PDF report for a past scan from History, rather than
// storing every report in memory/DB up front -- the backend regenerates it
// on demand from the persisted prediction row + image.
export async function fetchReport(predictionId: string): Promise<string> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    throw new Error("You must be signed in to view a report.");
  }

  const res = await fetch(`${API_BASE_URL}/predictions/${predictionId}/report`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Server returned ${res.status}${text ? `:\n${text}` : ""}`);
  }

  const { report_base64 } = await res.json();
  return `data:application/pdf;base64,${report_base64}`;
}

// Optional clinician feedback: the actual diagnosis for a scan, used later
// to evaluate/retrain the model. Entirely optional -- regular users never
// see this, so failures here should never be treated as scan failures.
export async function submitFeedback(predictionId: string, groundTruthClassIndex: number): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    throw new Error("You must be signed in to submit feedback.");
  }

  const res = await fetch(`${API_BASE_URL}/predictions/${predictionId}/feedback`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ground_truth_class_index: groundTruthClassIndex }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Server returned ${res.status}${text ? `:\n${text}` : ""}`);
  }
}
