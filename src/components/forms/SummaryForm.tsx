"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useResumeStore } from "@/store/resume.store";
import { updateResume as apiUpdateResume } from "@/apis/resume.api";
import { useParams } from "next/navigation";
import { AlignLeft } from "lucide-react";

interface Props {
  onAIRequest?: (context: {
    type: "summary";
    jobTitle: string;
    experienceLevel: string;
    skills: string[];
  }) => void;
}

export default function SummaryForm({ onAIRequest }: Props) {
  const params = useParams();
  const resumeId = params?.resumeId as string;
  const { resume, updateSection, setSaveStatus } = useResumeStore();

  const [summary, setSummary] = useState(resume.summary || "");

  // Sync from store
  const prevSummaryRef = useRef(resume.summary);
  if (resume.summary !== prevSummaryRef.current) {
    prevSummaryRef.current = resume.summary;
    setSummary(resume.summary || "");
  }

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback(
    async (value: string) => {
      updateSection("summary", value);
      if (!resumeId) return;
      setSaveStatus("saving");
      try {
        await apiUpdateResume(resumeId, { summary: value });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    },
    [resumeId, updateSection, setSaveStatus]
  );

  useEffect(() => {
    const handleAIApply = (event: Event) => {
      const customEvent = event as CustomEvent<{ type: string; result: string }>;
      if (customEvent?.detail?.type !== "summary" || !customEvent.detail.result) return;
      const value = customEvent.detail.result;
      setSummary(value);
      save(value);
    };

    window.addEventListener("ai-apply", handleAIApply as EventListener);
    return () => window.removeEventListener("ai-apply", handleAIApply as EventListener);
  }, [save]);

  const handleChange = (value: string) => {
    setSummary(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => save(value), 1200);
  };

  const wordCount = summary.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Prompt for AI panel */}
      {onAIRequest && (
        <div
          style={{
            background: "var(--accent-light)",
            border: "1px solid #FEDAD0",
            borderRadius: 10,
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <AlignLeft size={15} style={{ color: "var(--accent)", marginTop: 1, flexShrink: 0 }} />
            <p style={{ fontSize: 13, color: "#7C3D2A", lineHeight: 1.5, margin: 0 }}>
              Need help writing your summary? Use AI to generate a polished, ATS-friendly resume summary from your current details.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-accent"
            style={{ width: "100%", padding: "10px 12px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
            onClick={() =>
              onAIRequest({
                type: "summary",
                jobTitle: (resume.personalInfo as { jobTitle?: string })?.jobTitle || "Professional",
                experienceLevel: "Mid-level",
                skills: resume.skills || [],
              })
            }
          >
            ✦ Generate AI Summary
          </button>
        </div>
      )}

      <div className="field">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <label className="label" style={{ margin: 0 }} htmlFor="summary-textarea">
            Professional Summary
          </label>
          <span style={{ fontSize: 12, color: wordCount > 80 ? "#EF4444" : "var(--secondary-text)" }}>
            {wordCount} / 80 words
          </span>
        </div>
        <textarea
          id="summary-textarea"
          className="input-base"
          rows={8}
          placeholder="Write 50–80 words describing your professional background, key skills, and what makes you a strong candidate for the role. The AI can generate this for you."
          value={summary}
          onChange={(e) => handleChange(e.target.value)}
          style={{ resize: "vertical" }}
        />
        <p className="label-muted" style={{ fontSize: 12, marginTop: 6 }}>
          Aim for 50–80 words. ATS systems parse summaries for keyword density.
        </p>
      </div>
    </div>
  );
}