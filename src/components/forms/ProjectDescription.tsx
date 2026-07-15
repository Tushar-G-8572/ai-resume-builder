"use client";

import { useState, useCallback, useRef } from "react";
import { useResumeStore, Project } from "@/store/resume.store";
import { updateResume as apiUpdateResume } from "@/apis/resume.api";
import { useParams } from "next/navigation";
import { Plus, Trash2, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { generateProjectDescription } from "@/apis/ai.api";

function uid() {
  return Math.random().toString(36).slice(2);
}

interface Props {
  onAIRequest?: (context: {
    type: "project";
    index: number;
    title: string;
    techStack: string[];
  }) => void;
}

interface EntryState extends Project {
  open: boolean;
  techInput: string;
}

export default function ProjectsForm({ onAIRequest }: Props) {
  const params = useParams();
  const resumeId = params?.resumeId as string;
  const { resume, updateSection, setSaveStatus } = useResumeStore();

  const [entries, setEntries] = useState<EntryState[]>(
    (resume.projects || []).map((p) => ({
      ...p,
      open: true,
      techInput: (p.techStack || []).join(", "),
    }))
  );

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleProjectDescription = async (context: {
    index: number;
    title: string;
    techStack: string[];
  }) => {
    try {
      const generated = await generateProjectDescription({
        jobTitle: context.title || "Project",
        techStack: context.techStack || [],
      });

      const updated = entries.map((entry, idx) =>
        idx === context.index ? { ...entry, description: generated } : entry
      );

      setEntries(updated);
      debouncedSave(updated);
    } catch {
      console.error("Failed to generate project description");
    }
  };

  const persist = useCallback(
    async (list: Project[]) => {
      updateSection("projects", list);
      if (!resumeId) return;
      setSaveStatus("saving");
      try {
        await apiUpdateResume(resumeId, { project: list });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    },
    [resumeId, updateSection, setSaveStatus]
  );

  const debouncedSave = (list: EntryState[]) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const clean: Project[] = list.map(({ open: _open, techInput, ...rest }) => ({
      ...rest,
      techStack: techInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    }));
    timerRef.current = setTimeout(() => persist(clean), 1200);
  };

  const addEntry = () => {
    const newEntry: EntryState = {
      id: uid(),
      title: "",
      githubUrl: "",
      liveUrl: "",
      techStack: [],
      description: "",
      open: true,
      techInput: "",
    };
    const updated = [...entries, newEntry];
    setEntries(updated);
  };

  const removeEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    debouncedSave(updated);
  };

  const updateField = (id: string, field: keyof EntryState, value: string) => {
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

  const setDescription = (id: string, desc: string) => {
    updateField(id, "description", desc);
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
          No projects added yet. Showcase your best work below.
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
                {entry.title || `Project ${idx + 1}`}
              </div>
              {entry.techInput && (
                <div style={{ fontSize: 12, color: "var(--secondary-text)", marginTop: 2 }}>
                  {entry.techInput}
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
            <div style={{ padding: 16, borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="field">
                <label className="label">Project Name</label>
                <input
                  className="input-base"
                  placeholder="E.g. TaskFlow – Project Management App"
                  value={entry.title}
                  onChange={(e) => updateField(entry.id, "title", e.target.value)}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="field">
                  <label className="label">
                    {/* <span className="flex items-center gap-1">
                      <Github size={12} /> GitHub URL
                    </span> */}
                  </label>
                  <input
                    className="input-base"
                    placeholder="github.com/user/project"
                    value={entry.githubUrl}
                    onChange={(e) => updateField(entry.id, "githubUrl", e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="label">
                    <span className="flex items-center gap-1">
                      <ExternalLink size={12} /> Live URL
                    </span>
                  </label>
                  <input
                    className="input-base"
                    placeholder="yourproject.vercel.app"
                    value={entry.liveUrl}
                    onChange={(e) => updateField(entry.id, "liveUrl", e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="label">Tech Stack</label>
                <input
                  className="input-base"
                  placeholder="React, Node.js, PostgreSQL, Redis (comma-separated)"
                  value={entry.techInput}
                  onChange={(e) => updateField(entry.id, "techInput", e.target.value)}
                />
                {entry.techInput && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                    {entry.techInput
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .map((t) => (
                        <span key={t} className="tag">
                          {t}
                        </span>
                      ))}
                  </div>
                )}
              </div>

              <div className="field">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label className="label" style={{ margin: 0 }}>Description</label>
                  {onAIRequest && (
                    <button
                      type="button"
                      className="btn btn-accent btn-sm"
                      // onClick={() =>
                      //   onAIRequest({
                      //     type: "project",
                      //     index: idx,
                      //     title: entry.title,
                      //     techStack: entry.techInput.split(",").map((s) => s.trim()).filter(Boolean),
                      //   })
                      // }
                      onClick={() =>
                        handleProjectDescription({
                          index: idx,
                          title: entry.title,
                          techStack: entry.techInput
                            .split(",")
                            .map((value) => value.trim())
                            .filter(Boolean),
                        })
                      }
                    >
                      ✦ Generate with AI
                    </button>
                  )}
                </div>
                <textarea
                  className="input-base"
                  rows={4}
                  placeholder="Describe what the project does, the tech decisions made, and your impact."
                  value={entry.description}
                  onChange={(e) => setDescription(entry.id, e.target.value)}
                />
              </div>
            </div>
          )}
        </div>
      ))}

      <button type="button" className="btn btn-outline" onClick={addEntry} style={{ alignSelf: "flex-start" }}>
        <Plus size={14} />
        Add Project
      </button>
    </div>
  );
}