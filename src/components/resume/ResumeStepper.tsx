"use client";

import {
  User, AlignLeft, Briefcase, FolderGit2, Cpu, GraduationCap, BarChart2, Eye, Check,
} from "lucide-react";

export const STEPS = [
  { id: 1, label: "Personal Info", icon: <User size={15} /> },
  { id: 2, label: "Summary", icon: <AlignLeft size={15} /> },
  { id: 3, label: "Experience", icon: <Briefcase size={15} /> },
  { id: 4, label: "Projects", icon: <FolderGit2 size={15} /> },
  { id: 5, label: "Skills", icon: <Cpu size={15} /> },
  { id: 6, label: "Education", icon: <GraduationCap size={15} /> },
  { id: 7, label: "ATS Review", icon: <BarChart2 size={15} /> },
  { id: 8, label: "Preview", icon: <Eye size={15} /> },
];

interface Props {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  completedSteps?: number[];
}

export default function ResumeStepper({ currentStep, setCurrentStep, completedSteps = [] }: Props) {
  return (
    <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {STEPS.map((step) => {
        const isActive = currentStep === step.id;
        const isDone = completedSteps.includes(step.id) && !isActive;

        return (
          <button
            key={step.id}
            type="button"
            id={`step-btn-${step.id}`}
            onClick={() => setCurrentStep(step.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 12px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.15s ease",
              fontFamily: "inherit",
              background: isActive ? "var(--primary-text)" : "transparent",
              color: isActive ? "#fff" : isDone ? "var(--primary-text)" : "var(--secondary-text)",
              fontWeight: isActive ? 600 : 400,
              fontSize: 13,
            }}
          >
            {/* Number/icon circle */}
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                fontSize: 11,
                fontWeight: 600,
                background: isActive
                  ? "rgba(255,255,255,0.15)"
                  : isDone
                  ? "var(--success)"
                  : "var(--muted)",
                color: isActive ? "#fff" : isDone ? "#fff" : "var(--secondary-text)",
                border: isActive ? "1px solid rgba(255,255,255,0.2)" : "none",
              }}
            >
              {isDone ? <Check size={12} /> : step.id}
            </span>

            <span style={{ flex: 1 }}>{step.label}</span>

            {/* Icon on right for active */}
            {isActive && (
              <span style={{ opacity: 0.7 }}>{step.icon}</span>
            )}
          </button>
        );
      })}
    </nav>
  );
}