"use client";

import { useState, useCallback, useRef } from "react";
import { useResumeStore, Education } from "@/store/resume.store";
import { updateResume as apiUpdateResume } from "@/apis/resume.api";
import { useParams } from "next/navigation";
import { Plus, Trash2, ChevronDown, ChevronUp, GraduationCap } from "lucide-react";

function uid() {
  return Math.random().toString(36).slice(2);
}

interface EntryState extends Education {
  open: boolean;
}

export default function EducationForm() {
  const params = useParams();
  const resumeId = params?.resumeId as string;
  const { resume, updateSection, setSaveStatus } = useResumeStore();

  const [entries, setEntries] = useState<EntryState[]>(
    (resume.education || []).map((e) => ({ ...e, open: true }))
  );

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleUpdateEducation = async (list: EntryState[]) => {
    const cleaned = list.map((item) => ({
      institute: item.institute || "",
      degree: item.degree || "",
      startDate: item.startDate || "",
      endDate: item.endDate || "",
    }));

    updateSection("education", list);

    if (!resumeId) return;
    setSaveStatus("saving");

    try {
      await apiUpdateResume(resumeId, { education: cleaned });
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  };

  const persist = useCallback(
    async (list: EntryState[]) => {
      const cleaned = list.map((item) => ({
        institute: item.institute || "",
        degree: item.degree || "",
        startDate: item.startDate || "",
        endDate: item.endDate || "",
      }));

      updateSection("education", list);
      if (!resumeId) return;
      setSaveStatus("saving");
      try {
        await apiUpdateResume(resumeId, { education: cleaned });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    },
    [resumeId, updateSection, setSaveStatus]
  );

  const debouncedSave = (list: EntryState[]) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => persist(list), 1200);
  };

  const addEntry = () => {
    const newEntry: EntryState = {
      id: uid(),
      degree: "",
      institute: "",
      startDate: "",
      endDate: "",
      cgpa: "",
      open: true,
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
          <GraduationCap size={28} style={{ margin: "0 auto 10px", opacity: 0.4 }} />
          Add your education history below.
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
                {entry.degree || `Education ${idx + 1}`}
              </div>
              {entry.institute && (
                <div style={{ fontSize: 12, color: "var(--secondary-text)", marginTop: 2 }}>
                  {entry.institute}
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
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label className="label">Degree / Qualification</label>
                  <input
                    className="input-base"
                    placeholder="B.Tech Computer Science"
                    value={entry.degree}
                    onChange={(e) => updateField(entry.id, "degree", e.target.value)}
                  />
                </div>

                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label className="label">Institution</label>
                  <input
                    className="input-base"
                    placeholder="Massachusetts Institute of Technology"
                    value={entry.institute}
                    onChange={(e) => updateField(entry.id, "institute", e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="label">Start Year</label>
                  <input
                    className="input-base"
                    placeholder="2020"
                    maxLength={4}
                    value={entry.startDate}
                    onChange={(e) => updateField(entry.id, "startDate", e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="label">End Year</label>
                  <input
                    className="input-base"
                    placeholder="2024"
                    maxLength={4}
                    value={entry.endDate}
                    onChange={(e) => updateField(entry.id, "endDate", e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="label">CGPA / Grade (optional)</label>
                  <input
                    className="input-base"
                    placeholder="8.5 / 10"
                    value={entry.cgpa}
                    onChange={(e) => updateField(entry.id, "cgpa", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      <button
        type="button"
        className="btn btn-outline"
        onClick={addEntry}
      >
        <Plus size={14} />
        Add Education
      </button>
      <button
        type="button"
        className="btn btn-outline"
        onClick={() => handleUpdateEducation(entries)}
        style={{ backgroundColor: "#222", color:'white' }}
      >
        Apply Education
      </button>
    </div>
  );
}