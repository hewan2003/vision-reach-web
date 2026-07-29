import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import { AnalysisResult, ScanType } from "../types";

export interface HistoryItem {
  id: string;
  label: string;
  date: string;
  status: string;
  tone: "normal" | "warning" | "critical";
  hasReport: boolean;
  result: AnalysisResult;
}

function toHistoryItem(row: any): HistoryItem {
  const scanType: ScanType = row.scan_type;
  const isPositive = scanType === "dr" ? row.class_index > 0 : row.class_index === 1;
  const status = !isPositive ? "All Clear" : scanType === "dr" ? "DR Detected" : "Glaucoma Detected";
  const tone: HistoryItem["tone"] = !isPositive ? "normal" : scanType === "dr" ? "critical" : "warning";

  const assessment = { score: row.class_index, prediction: row.label, confidence: Number(row.confidence) };

  const result: AnalysisResult = {
    predictionId: row.id,
    patientId: row.patient_id,
    examDate: row.exam_date,
    examQuality: "good",
    outcome: row.outcome,
    recommendation: row.recommendation,
    ...(scanType === "dr" ? { dr: assessment } : { glc: assessment }),
  };

  return {
    id: row.id,
    label: scanType === "dr" ? "Retinal Scan — Diabetic Retinopathy" : "Retinal Scan — Glaucoma",
    date: new Date(row.created_at).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    status,
    tone,
    hasReport: true,
    result,
  };
}

// Real scan history, replacing the old hardcoded HISTORY_ITEMS mock. Each
// mounted screen (HomeTab, HistoryTab) calls this independently -- since only
// one of them is ever mounted at a time (tab switching, not stacking), this
// doesn't duplicate in-flight requests in practice.
export function usePredictions() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setItems([]);
      setLoading(false);
      return;
    }

    const { data, error: queryError } = await supabase
      .from("predictions")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });

    if (queryError) {
      setError(queryError.message);
      setItems([]);
    } else {
      setItems((data ?? []).map(toHistoryItem));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { items, loading, error, reload };
}
