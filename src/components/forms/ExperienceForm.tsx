"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useResumeStore, WorkExperience } from "@/store/resume.store";
import { updateResume as apiUpdateResume } from "@/apis/resume.api";
import { useParams } from "next/navigation";
import { Plus, Trash2, ChevronDown, ChevronUp, Calendar } from "lucide-react";
import { generateExperience } from "@/apis/ai.api";

function uid() {
  return Math.random().toString(36).slice(2);
}

interface Props {
  onAIRequest?: (context: {
    type: "experience";
    index: number;
    jobRole: string;
    techStack: string[];
    experienceLevel: string;
    yearsOfExperience: number;
  }) => void;
}

interface EntryState extends WorkExperience {
  open: boolean;
  experienceLevel: string;
  yearsOfExperience: number;
  techStackInput: string;
}

export default function ExperienceForm({ onAIRequest }: Props) {
  const params = useParams();
  const resumeId = params?.resumeId as string;
  const { resume, updateSection, setSaveStatus } = useResumeStore();

  const [entries, setEntries] = useState<EntryState[]>(
    (resume.workExperience || []).map((e) => ({
      ...e,
      open: true,
      experienceLevel: "Mid-level",
      yearsOfExperience: 3,
      techStackInput: (resume.skills || []).join(", "),
    }))
  );

  useEffect(() => {
    setEntries((resume.workExperience || []).map((e) => ({
      ...e,
      open: true,
      experienceLevel: "Mid-level",
      yearsOfExperience: 3,
      techStackInput: (resume.skills || []).join(", "),
    })));
  }, [resume.workExperience, resume.skills]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback(
    async (list: WorkExperience[]) => {
      updateSection("workExperience", list);
      if (!resumeId) return;
      setSaveStatus("saving");
      try {
        await apiUpdateResume(resumeId, { workExpirence: list });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    },
    [resumeId, updateSection, setSaveStatus]
  );

  const handleGenerate = async (payload: {
    index: number;
    jobRole: string;
    techStack: string[];
    experienceLevel: string;
    yearsOfExperience: number;
  }) => {
    try {
      const generated = await generateExperience({
        jobRole: payload.jobRole,
        experienceLevel: payload.experienceLevel,
        yearsOfExperience: payload.yearsOfExperience,
        techStack: payload.techStack,
      });

      const updated = entries.map((entry, idx) =>
        idx === payload.index ? { ...entry, description: generated } : entry
      );

      setEntries(updated);
      debouncedSave(updated);
    } catch {
      console.error("Failed to generate experience description");
    }
  };

  useEffect(() => {
    const handleAIApply = (event: Event) => {
      const customEvent = event as CustomEvent<{ type: string; index?: number; result: string }>;
      if (customEvent?.detail?.type !== "experience" || customEvent.detail.index == null) return;

      const updated = entries.map((entry, idx) =>
        idx === customEvent.detail.index
          ? { ...entry, description: customEvent.detail.result }
          : entry
      );
      setEntries(updated);
      debouncedSave(updated);
    };

    window.addEventListener("ai-apply", handleAIApply as EventListener);
    return () => window.removeEventListener("ai-apply", handleAIApply as EventListener);
  }, [entries]);

  const debouncedSave = (list: WorkExperience[]) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => persist(list), 1200);
  };

  const updateMetaField = (
    id: string,
    field: keyof Pick<EntryState, "experienceLevel" | "yearsOfExperience" | "techStackInput">,
    value: string | number
  ) => {
    const updated = entries.map((e) =>
      e.id === id ? { ...e, [field]: value } : e
    );
    setEntries(updated);
  };

  const addEntry = () => {
    const newEntry: EntryState = {
      id: uid(),
      company: "",
      position: "",
      startDate: "",
      endDate: "",
      description: "",
      open: true,
      experienceLevel: "Mid-level",
      yearsOfExperience: 3,
      techStackInput: (resume.skills || []).join(", "),
    };
    const updated = [...entries, newEntry];
    setEntries(updated);
    debouncedSave(updated);
  };

  const removeEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    debouncedSave(updated);
  };

  const updateField = (id: string, field: keyof WorkExperience, value: string) => {
    const updated = entries.map((e) =>
      e.id === id ? { ...e, [field]: value } : e
    );
    setEntries(updated);
    debouncedSave(updated);
  };

  const toggleOpen = (id: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, open: !e.open } : e))
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {entries.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "32px 16px",
            background: "var(--muted)",
            borderRadius: 10,
            color: "var(--secondary-text)",
            fontSize: 14,
          }}
        >
          No experience entries yet. Add your first one below.
        </div>
      )}

      {entries.map((entry, idx) => (
        <div
          key={idx}
          className="card fade-in"
          style={{ padding: 0, overflow: "hidden" }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 16px",
              cursor: "pointer",
              background: entry.open ? "var(--surface)" : "var(--muted)",
            }}
            onClick={() => toggleOpen(entry.id)}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>
                {entry.position || `Experience ${idx + 1}`}
              </div>
              {entry.company && (
                <div style={{ fontSize: 12, color: "var(--secondary-text)", marginTop: 2 }}>
                  {entry.company}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); removeEntry(entry.id); }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#EF4444",
                  padding: 4,
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Trash2 size={14} />
              </button>
              {entry.open ? <ChevronUp size={15} style={{ color: "var(--secondary-text)" }} /> : <ChevronDown size={15} style={{ color: "var(--secondary-text)" }} />}
            </div>
          </div>

          {/* Body */}
          {entry.open && (
            <div style={{ padding: "16px", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="field">
                  <label className="label">Company</label>
                  <input
                    className="input-base"
                    placeholder="Acme Corp"
                    value={entry.company}
                    onChange={(e) => updateField(entry.id, "company", e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="label">Role / Position</label>
                  <input
                    className="input-base"
                    placeholder="Software Engineer"
                    value={entry.position}
                    onChange={(e) => updateField(entry.id, "position", e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="field">
                  <label className="label">Experience Level</label>
                  <select
                    className="input-base"
                    value={entry.experienceLevel}
                    onChange={(e) => updateMetaField(entry.id, "experienceLevel", e.target.value)}
                  >
                    <option value="Fresher">Fresher</option>
                    <option value="Junior">Junior</option>
                    <option value="Mid-level">Mid-level</option>
                    <option value="Senior">Senior</option>
                    <option value="Lead/Manager">Lead / Manager</option>
                  </select>
                </div>
                <div className="field">
                  <label className="label">Years in Role</label>
                  <input
                    className="input-base"
                    type="number"
                    min={0}
                    value={entry.yearsOfExperience}
                    onChange={(e) => updateMetaField(entry.id, "yearsOfExperience", Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="field">
                <label className="label">Tech Stack</label>
                <input
                  className="input-base"
                  placeholder="React, Node.js, PostgreSQL"
                  value={entry.techStackInput}
                  onChange={(e) => updateMetaField(entry.id, "techStackInput", e.target.value)}
                />
                <p className="label-muted" style={{ fontSize: 12, marginTop: 6 }}>
                  Enter comma-separated technologies to help AI write the description.
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="field">
                  <label className="label">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} /> Start Date
                    </span>
                  </label>
                  <input
                    className="input-base"
                    placeholder="Jan 2022"
                    value={entry.startDate}
                    onChange={(e) => updateField(entry.id, "startDate", e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="label">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} /> End Date
                    </span>
                  </label>
                  <input
                    className="input-base"
                    placeholder="Present"
                    value={entry.endDate}
                    onChange={(e) => updateField(entry.id, "endDate", e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label className="label" style={{ margin: 0 }}>Description</label>
                  {onAIRequest && (
                    <button
                      type="button"
                      className="btn btn-accent btn-sm"
                      onClick={() =>
                        handleGenerate({
                          index: idx,
                          jobRole: entry.position || entry.company || "Professional",
                          techStack: entry.techStackInput
                            .split(",")
                            .map((value) => value.trim())
                            .filter(Boolean),
                          experienceLevel: entry.experienceLevel,
                          yearsOfExperience: entry.yearsOfExperience,
                        })
                      }
                    >
                      ✦ Suggest Experience with AI
                    </button>
                  )}
                </div>
                <textarea
                  className="input-base"
                  rows={5}
                  placeholder="• Describe your key responsibilities and achievements&#10;• Use action verbs and quantify impact where possible&#10;• Focus on ATS-friendly keywords"
                  value={entry.description}
                  onChange={(e) => updateField(entry.id, "description", e.target.value)}
                />
              </div>
            </div>
          )}
        </div>
      ))}

      <button type="button" className="btn btn-outline" onClick={addEntry} style={{ alignSelf: "flex-start" }}>
        <Plus size={14} />
        Add Experience
      </button>
    </div>
  );
}