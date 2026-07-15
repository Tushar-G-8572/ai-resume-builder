"use client";

import { useState } from "react";
import { getATSScore } from "@/apis/ai.api";
import { updateResume as apiUpdateResume } from "@/apis/resume.api";
import { useResumeStore, ResumeData, WorkExperience, Project, Education } from "@/store/resume.store";
import { useParams } from "next/navigation";
import { CheckCircle2, AlertTriangle, Lightbulb, Loader2, BarChart2, RefreshCw } from "lucide-react";

interface ATSData {
  atsScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}

function buildResumeText(resume: ResumeData): string {
  const lines: string[] = [];
  console.log(resume.personalInfo)
  const p = resume.personalInfo || {};
  if (p.fullname) lines.push(p.fullname);
  // if (p.jobTitle) lines.push(p.jobTitle);
  if (p.email) lines.push(p.email);
  if (p.mobile) lines.push(p.mobile);
  if (p.location) lines.push(p.location);
  if (resume.summary) lines.push("\nSUMMARY\n" + resume.summary);
  if (resume.workExperience?.length) {
    lines.push("\nEXPERIENCE");
    resume.workExperience.forEach((exp: WorkExperience) => {
      lines.push(`${exp.position} at ${exp.company} (${exp.startDate} – ${exp.endDate})`);
      if (exp.description) lines.push(exp.description);
    });
  }
  if (resume.projects?.length) {
    lines.push("\nPROJECTS");
    resume.projects.forEach((proj: Project) => {
      lines.push(`${proj.title}: ${proj.description}`);
      if (proj.techStack?.length) lines.push("Tech: " + proj.techStack.join(", "));
    });
  }
  if (resume.skills?.length) {
    lines.push("\nSKILLS\n" + resume.skills.join(", "));
  }
  if (resume.education?.length) {
    lines.push("\nEDUCATION");
    resume.education.forEach((edu: Education) => {
      lines.push(`${edu.degree} – ${edu.institute} (${edu.startYear}–${edu.endYear})`);
    });
  }
  return lines.join("\n");
}

function ScoreRing({ score }: { score: number }) {
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  const color = score >= 75 ? "var(--success)" : score >= 50 ? "#F59E0B" : "#EF4444";

  return (
    <div style={{ position: "relative", width: 130, height: 130, flexShrink: 0 }}>
      <svg width="130" height="130" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="65" cy="65" r={radius} fill="none" stroke="var(--border)" strokeWidth={10} />
        <circle
          cx="65" cy="65" r={radius}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ fontSize: 28, fontWeight: 700, color, lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: 11, color: "var(--secondary-text)", marginTop: 2 }}>/ 100</span>
      </div>
    </div>
  );
}

export default function ATSReview() {
  const params = useParams();
  const resumeId = params?.resumeId as string;
  const { resume, updateSection, setSaveStatus } = useResumeStore();
  const [data, setData] = useState<ATSData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    setLoading(true);
    setError("");
    try {
      const text = buildResumeText(resume);
      const raw = await getATSScore(text);
      // Parse JSON — AI returns stringified JSON
      let parsed: ATSData;
      if (typeof raw === "string") {
        const clean = raw.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(clean);
      } else {
        parsed = raw as ATSData;
      }
      setData(parsed);
      updateSection("atsAnalysis", parsed);

      if (resumeId) {
        setSaveStatus("saving");
        try {
          await apiUpdateResume(resumeId, { atsAnalysis: parsed });
          setSaveStatus("saved");
        } catch {
          setSaveStatus("error");
        }
      }
    } catch {
      setError("Failed to analyze resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* CTA Banner */}
      {!data && (
        <div
          style={{
            background: "var(--muted)",
            borderRadius: 12,
            padding: "28px 24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "var(--surface)",
              border: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BarChart2 size={24} style={{ color: "var(--success)" }} />
          </div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>
              ATS Compatibility Analysis
            </h3>
            <p style={{ fontSize: 13, color: "var(--secondary-text)", maxWidth: 340 }}>
              Our AI will analyze your resume against ATS criteria and score it from 0–100,
              identifying gaps and suggesting improvements.
            </p>
          </div>
          <button
            className="btn btn-accent"
            onClick={analyze}
            disabled={loading}
            id="run-ats-btn"
          >
            {loading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <BarChart2 size={15} />
                Analyze My Resume
              </>
            )}
          </button>
          {error && (
            <p style={{ color: "#EF4444", fontSize: 13 }}>{error}</p>
          )}
        </div>
      )}

      {/* Results */}
      {data && (
        <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Score Card */}
          <div className="card" style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
            <ScoreRing score={data.atsScore} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                    background: data.atsScore >= 75 ? "var(--success-light)" : data.atsScore >= 50 ? "#FFFBEB" : "#FEF2F2",
                    color: data.atsScore >= 75 ? "var(--success)" : data.atsScore >= 50 ? "#D97706" : "#EF4444",
                    padding: "3px 8px",
                    borderRadius: 20,
                  }}
                >
                  {data.atsScore >= 75 ? "ATS Friendly" : data.atsScore >= 50 ? "Needs Work" : "Low Score"}
                </span>
              </div>
              <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>ATS Compatibility Score</h2>
              <p style={{ fontSize: 13, color: "var(--secondary-text)", lineHeight: 1.6 }}>
                {data.summary}
              </p>
              <button
                className="btn btn-ghost btn-sm"
                onClick={analyze}
                style={{ marginTop: 12 }}
                disabled={loading}
              >
                {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                Re-analyze
              </button>
            </div>
          </div>

          {/* Strengths */}
          <div className="card">
            <div className="flex items-center gap-2" style={{ marginBottom: 14 }}>
              <CheckCircle2 size={16} style={{ color: "var(--success)" }} />
              <h3 style={{ fontSize: 14, fontWeight: 600 }}>Strengths</h3>
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {data.strengths.map((s, i) => (
                <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13 }}>
                  <span style={{ color: "var(--success)", marginTop: 2, flexShrink: 0 }}>✓</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Areas to Improve */}
          <div className="card">
            <div className="flex items-center gap-2" style={{ marginBottom: 14 }}>
              <AlertTriangle size={16} style={{ color: "#F59E0B" }} />
              <h3 style={{ fontSize: 14, fontWeight: 600 }}>Areas for Improvement</h3>
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {data.improvements.map((s, i) => (
                <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13 }}>
                  <span style={{ color: "#F59E0B", marginTop: 2, flexShrink: 0 }}>!</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recommendations */}
          <div className="card">
            <div className="flex items-center gap-2" style={{ marginBottom: 14 }}>
              <Lightbulb size={16} style={{ color: "var(--accent)" }} />
              <h3 style={{ fontSize: 14, fontWeight: 600 }}>Recommendations</h3>
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {data.recommendations.map((s, i) => (
                <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13 }}>
                  <span
                    style={{
                      color: "var(--accent)",
                      fontWeight: 700,
                      marginTop: 1,
                      flexShrink: 0,
                      fontSize: 12,
                    }}
                  >
                    {i + 1}.
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}