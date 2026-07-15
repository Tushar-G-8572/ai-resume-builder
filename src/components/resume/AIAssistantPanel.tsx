"use client";

import { useState } from "react";
import { Sparkles, Loader2, X, Check, Copy } from "lucide-react";
import { generateSummary} from "@/apis/ai.api";
import { toast } from "sonner";

export type AIContextType = "summary" | "experience" | "project" | "skills" | null;

export interface AIContext {
  type: AIContextType;
  index?: number;
  jobTitle?: string;
  experienceLevel?: string;
  skills?: string[];
  position?: string;
  techStack?: string[];
  title?: string;
  onClose?: () => void;
  onApply?: (result: string, index?: number) => void;
}

interface Props {
  context: AIContext | null;
}

export default function AIAssistantPanel({ context }: Props) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  
  // Input states for fine-tuning before generation
  const [expLevel, setExpLevel] = useState("Mid-level");
  const [yearsExp, setYearsExp] = useState(3);
  const [jobTitle, setJobTitle] = useState(context?.jobTitle || "Professional");
  const [skillsInput, setSkillsInput] = useState(context?.skills?.join(", ") || "");

  
  if (!context) {
    return (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", textAlign: "center", color: "var(--secondary-text)" }}>
        <Sparkles size={32} style={{ color: "var(--border)", marginBottom: 16 }} />
        <p style={{ fontSize: 14 }}>
          The AI Copilot is resting.<br />
          Click an AI button in the editor to get started.
        </p>
      </div>
    );
  }

  const handleGenerate = async () => {
    setLoading(true);
    setResult("");
    try {
      let res = "";
      switch (context.type) {
        case "summary": {
          const parsedSkills = skillsInput
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean);

          res = await generateSummary({
            jobTitle: jobTitle.trim() || context.jobTitle || "Professional",
            experienceLevel: expLevel,
            skills: parsedSkills.length > 0 ? parsedSkills : context.skills || [],
          });
          break;
        }
      }
      setResult(res);
    } catch {
      toast.error("Failed to generate content. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (context.onApply && result) {
      context.onApply(result, context.index);
      toast.success("Applied to your resume!");
      if (context.type !== "skills") {
        if (context.onClose) context.onClose();
      }
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    toast.success("Copied to clipboard");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div style={{ 
        padding: "16px 20px", 
        borderBottom: "1px solid #FEDAD0", 
        background: "var(--accent)", 
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Sparkles size={16} />
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>AI Copilot</h3>
        </div>
        <button 
          onClick={context.onClose}
          style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", display: "flex" }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: 20, flex: 1, overflowY: "auto", background: "var(--accent-light)" }}>
        
        <div style={{ marginBottom: 20 }}>
          <h4 style={{ fontSize: 13, fontWeight: 600, color: "#7C3D2A", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Task
          </h4>
          <p style={{ fontSize: 14, color: "var(--primary-text)" }}>
            {context.type === "summary" && "Generate a professional summary"}
            {context.type === "experience" && `Write description for ${context.position || "role"}`}
            {context.type === "project" && `Write description for ${context.title || "project"}`}
            {context.type === "skills" && "Suggest relevant technical skills"}
          </p>
        </div>

        {/* Inputs */}

        <div className="field">
          {context.type === "summary" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="label" style={{ color: "#7C3D2A" }}>Job Title</label>
                <input
                  type="text"
                  className="input-base"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Software Engineer"
                  style={{ background: "#fff", borderColor: "#FEDAD0" }}
                />
              </div>

              <div className="field" style={{ marginBottom: 0 }}>
                <label className="label" style={{ color: "#7C3D2A" }}>Skills</label>
                <textarea
                  className="input-base"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="e.g. React, Next.js, TypeScript"
                  rows={4}
                  style={{ background: "#fff", borderColor: "#FEDAD0", resize: "vertical" }}
                />
              </div>

              <label className="label" style={{ color: "#7C3D2A" }}>Experience Level</label>
              <select
                className="input-base"
                value={expLevel}
                onChange={(e) => setExpLevel(e.target.value)}
                style={{ background: "#fff", borderColor: "#FEDAD0" }}
              >
                <option value="Fresher">Fresher (0 years)</option>
                <option value="Junior">Junior (1-2 years)</option>
                <option value="Mid-level">Mid-level (3-5 years)</option>
                <option value="Senior">Senior (5+ years)</option>
                <option value="Lead/Manager">Lead / Manager</option>
              </select>
            </div>
          )}

          {context.type === "experience" && (
            <div className="field">
              <label className="label" style={{ color: "#7C3D2A" }}>Years at Role</label>
              <input
                type="number"
                className="input-base"
                value={yearsExp}
                onChange={(e) => setYearsExp(Number(e.target.value))}
                min={0}
                style={{ background: "#fff", borderColor: "#FEDAD0" }}
              />
            </div>
          )}
        </div>
        

        <button 
          className="btn btn-accent" 
          style={{ width: "100%", marginBottom: 24, padding: "12px" }}
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {loading ? "Generating..." : "Generate Content"}
        </button>

        {/* Result */}
        {result && (
          <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: "#7C3D2A", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Result
              </h4>
              <button 
                onClick={copyToClipboard}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent)", display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 500 }}
              >
                <Copy size={12} /> Copy
              </button>
            </div>
            
            <div style={{ 
              background: "#fff", 
              border: "1px solid #FEDAD0", 
              borderRadius: 8, 
              padding: 16,
              fontSize: 14,
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              color: "var(--primary-text)"
            }}>
              {result}
            </div>

            <button 
              className="btn" 
              style={{ width: "100%", background: "var(--primary-text)", color: "#fff" }}
              onClick={handleApply}
            >
              <Check size={16} />
              Apply to Resume
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
