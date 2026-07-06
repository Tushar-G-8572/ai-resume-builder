"use client";

import { useState, useCallback, useRef, KeyboardEvent, useEffect } from "react";
import { useResumeStore } from "@/store/resume.store";
import { updateResume as apiUpdateResume } from "@/apis/resume.api";
import { useParams } from "next/navigation";
import { X, Plus } from "lucide-react";

interface Props {
  onAIRequest?: (context: {
    type: "skills";
    jobTitle: string;
    experienceLevel: string;
  }) => void;
}

export default function SkillsForm({ onAIRequest }: Props) {
  const params = useParams();
  const resumeId = params?.resumeId as string;
  const { resume, updateSection, setSaveStatus } = useResumeStore();

  const [skills, setSkills] = useState<string[]>(resume.skills || []);
  const [input, setInput] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback(
    async (list: string[]) => {
      updateSection("skills", list);
      if (!resumeId) return;
      setSaveStatus("saving");
      try {
        await apiUpdateResume(resumeId, { skills: list });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    },
    [resumeId, updateSection, setSaveStatus]
  );

  const addSkill = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || skills.includes(trimmed)) return;
    const updated = [...skills, trimmed];
    setSkills(updated);
    setInput("");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => persist(updated), 800);
  };

  const removeSkill = (skill: string) => {
    const updated = skills.filter((s) => s !== skill);
    setSkills(updated);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => persist(updated), 800);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(input);
    } else if (e.key === "Backspace" && input === "" && skills.length > 0) {
      removeSkill(skills[skills.length - 1]);
    }
  };

  // Called from AI panel with comma-separated string
  const injectSkills = (raw: string) => {
    const parsed = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && !skills.includes(s));
    const updated = [...skills, ...parsed];
    setSkills(updated);
    persist(updated);
  };

  // Expose injectSkills via a ref-like pattern using window event
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as unknown as { __injectSkills?: (res: string) => void }).__injectSkills = injectSkills;
    }
  }, [injectSkills]);

  const categories = [
    { label: "Languages", examples: ["JavaScript", "TypeScript", "Python", "Java", "Go"] },
    { label: "Frameworks", examples: ["React", "Next.js", "Node.js", "Express", "Django"] },
    { label: "Databases", examples: ["PostgreSQL", "MongoDB", "Redis", "MySQL"] },
    { label: "Tools", examples: ["Git", "Docker", "AWS", "CI/CD", "Figma"] },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Input + AI trigger */}
      <div className="field">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <label className="label" style={{ margin: 0 }}>Add Skills</label>
          {onAIRequest && (
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() =>
                onAIRequest({
                  type: "skills",
                  jobTitle: (resume.personalInfo as { jobTitle?: string })?.jobTitle || "",
                  experienceLevel: "",
                })
              }
            >
              ✦ Generate with AI
            </button>
          )}
        </div>

        {/* Tag input area */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            padding: "10px 12px",
            border: "1.5px solid var(--border)",
            borderRadius: 8,
            background: "var(--surface)",
            minHeight: 48,
            cursor: "text",
            transition: "border-color 0.15s",
          }}
          onClick={() => document.getElementById("skill-input")?.focus()}
        >
          {skills.map((skill) => (
            <span key={skill} className="tag">
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  color: "var(--secondary-text)",
                }}
              >
                <X size={11} />
              </button>
            </span>
          ))}
          <input
            id="skill-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => input.trim() && addSkill(input)}
            placeholder={skills.length === 0 ? "Type a skill and press Enter or comma..." : ""}
            style={{
              border: "none",
              outline: "none",
              background: "transparent",
              fontSize: 14,
              fontFamily: "inherit",
              minWidth: 180,
              flex: 1,
              color: "var(--primary-text)",
            }}
          />
        </div>
        <p className="label-muted" style={{ fontSize: 12, marginTop: 6 }}>
          Press <kbd style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: 4, padding: "1px 5px", fontSize: 11 }}>Enter</kbd> or{" "}
          <kbd style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: 4, padding: "1px 5px", fontSize: 11 }}>,</kbd> to add.{" "}
          <kbd style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: 4, padding: "1px 5px", fontSize: 11 }}>Backspace</kbd> to remove last.
        </p>
      </div>

      {/* Quick add suggestions */}
      <div>
        <p style={{ fontSize: 12, fontWeight: 500, color: "var(--secondary-text)", marginBottom: 10 }}>
          Quick add popular skills:
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {categories.map((cat) => (
            <div key={cat.label}>
              <p style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>
                {cat.label}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {cat.examples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => addSkill(ex)}
                    disabled={skills.includes(ex)}
                    style={{
                      fontSize: 12,
                      padding: "4px 10px",
                      borderRadius: 20,
                      border: "1px solid var(--border)",
                      background: skills.includes(ex) ? "var(--muted)" : "var(--surface)",
                      color: skills.includes(ex) ? "var(--secondary-text)" : "var(--primary-text)",
                      cursor: skills.includes(ex) ? "default" : "pointer",
                      transition: "all 0.15s",
                      fontFamily: "inherit",
                      opacity: skills.includes(ex) ? 0.5 : 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    {!skills.includes(ex) && <Plus size={10} />}
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ fontSize: 13, color: "var(--secondary-text)" }}>
        {skills.length} skill{skills.length !== 1 ? "s" : ""} added
      </div>
    </div>
  );
}