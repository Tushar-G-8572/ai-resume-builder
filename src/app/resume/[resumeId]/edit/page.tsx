"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { getResume } from "@/apis/resume.api";
import { useResumeStore } from "@/store/resume.store";

import ResumeStepper from "@/components/resume/ResumeStepper";
import PersonalForm from "@/components/forms/Personalform";
import SummaryForm from "@/components/forms/SummaryForm";
import ExperienceForm from "@/components/forms/ExperienceForm";
import ProjectsForm from "@/components/forms/ProjectDescription";
import SkillsForm from "@/components/forms/SkillsForm";
import EducationForm from "@/components/forms/EducationForm";
import ATSReview from "@/components/resume/ATSScoreCard";
import ResumePreview from "@/components/resume/ResumePreview";
import AIAssistantPanel, { AIContext } from "@/components/resume/AIAssistantPanel";

import { ChevronLeft, Loader2, Save, AlertCircle, FileText } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function ResumeEditor({ params }: { params: Promise<{ resumeId: string }> }) {
  const { resumeId } = use(params);
  const { setResume, saveStatus } = useResumeStore();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [aiContext, setAiContext] = useState<AIContext | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getResume(resumeId);
        // Map database fields to store fields
        setResume({
          _id: data._id,
          title: data.title || "",
          personalInfo: data.personalInfo || {},
          summary: data.summary || "",
          workExperience: data.workExpirence || [],
          projects: data.project || [],
          skills: data.skills || [],
          education: data.education || [],
        });
      } catch {
        toast.error("Failed to load resume");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [resumeId, setResume]);

  const handleAIRequest = (context: Omit<AIContext, "onClose" | "onApply">) => {
    setAiContext({
      ...context,
      onClose: () => setAiContext(null),
      onApply: (result, index) => {
        // We use window events or local form state for application, 
        // but for specific forms we can handle it globally if needed.
        // For Skills, we injected a global helper.
        if (context.type === "skills" && (window as unknown as { __injectSkills?: (res: string) => void }).__injectSkills) {
          (window as unknown as { __injectSkills?: (res: string) => void }).__injectSkills!(result);
        } else {
          // For text areas, the user can copy/paste, or we can use events.
          // Since we use controlled inputs in forms, copy/paste is safest,
          // but we can also broadcast a custom event.
          const event = new CustomEvent('ai-apply', { detail: { type: context.type, index, result } });
          window.dispatchEvent(event);
        }
      }
    });
  };

  const renderStep = () => {
    switch (step) {
      case 1: return <PersonalForm />;
      case 2: return <SummaryForm onAIRequest={handleAIRequest} />;
      case 3: return <ExperienceForm onAIRequest={handleAIRequest} />;
      case 4: return <ProjectsForm onAIRequest={handleAIRequest} />;
      case 5: return <SkillsForm onAIRequest={handleAIRequest} />;
      case 6: return <EducationForm />;
      case 7: return <ATSReview />;
      case 8: return null; // Handled structurally
      default: return <PersonalForm />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    );
  }

  const isPreviewMode = step === 8;
  const showAI = aiContext !== null;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "var(--bg)", overflow: "hidden" }}>
      
      {/* Navbar */}
      <header style={{ 
        height: 56, 
        background: "var(--surface)", 
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        flexShrink: 0
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link href="/dashboard" style={{ color: "var(--secondary-text)", display: "flex", alignItems: "center", gap: 4, textDecoration: "none", fontSize: 13, fontWeight: 500 }}>
            <ChevronLeft size={16} /> Dashboard
          </Link>
          <div style={{ width: 1, height: 16, background: "var(--border)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <FileText size={16} style={{ color: "var(--accent)" }} />
            <span style={{ fontWeight: 600, fontSize: 14 }}>Resume Editor</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Save Status Indicator */}
          {saveStatus === "saving" && (
            <span className="save-status save-saving fade-in">
              <Loader2 size={12} className="animate-spin" /> Saving...
            </span>
          )}
          {saveStatus === "saved" && (
            <span className="save-status save-saved fade-in">
              <Save size={12} /> Saved
            </span>
          )}
          {saveStatus === "error" && (
            <span className="save-status save-error fade-in">
              <AlertCircle size={12} /> Error saving
            </span>
          )}
        </div>
      </header>

      {/* Main Layout */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        
        {/* Left Sidebar Stepper */}
        {!isPreviewMode && (
          <aside style={{ 
            width: 240, 
            background: "var(--surface)", 
            borderRight: "1px solid var(--border)",
            padding: "24px 16px",
            overflowY: "auto",
            flexShrink: 0
          }}>
            <ResumeStepper currentStep={step} setCurrentStep={setStep} />
          </aside>
        )}

        {/* Center Content (Forms) */}
        {!isPreviewMode && (
          <main style={{ 
            flex: 1, 
            padding: "32px 40px", 
            overflowY: "auto",
            maxWidth: 800,
            margin: "0 auto",
            width: "100%"
          }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>
              {step === 1 && "Personal Information"}
              {step === 2 && "Professional Summary"}
              {step === 3 && "Work Experience"}
              {step === 4 && "Projects"}
              {step === 5 && "Skills"}
              {step === 6 && "Education"}
              {step === 7 && "ATS Review"}
            </h2>
            <div className="fade-in">
              {renderStep()}
            </div>
            
            {/* Step Navigation */}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 40, paddingTop: 20, borderTop: "1px solid var(--border)" }}>
              <button 
                className="btn btn-outline" 
                onClick={() => setStep(Math.max(1, step - 1))}
                disabled={step === 1}
              >
                Previous
              </button>
              <button 
                className="btn btn-primary" 
                onClick={() => setStep(Math.min(8, step + 1))}
              >
                {step === 7 ? "Preview Resume" : "Next Step"}
              </button>
            </div>
          </main>
        )}

        {/* Right Panel: AI Assistant OR Preview */}
        <aside style={{ 
          width: isPreviewMode ? "100%" : (showAI ? 380 : "45%"), 
          borderLeft: isPreviewMode ? "none" : "1px solid var(--border)",
          background: showAI ? "var(--accent-light)" : "var(--muted)",
          transition: "width 0.3s ease",
          position: "relative",
          zIndex: 5
        }}>
          {isPreviewMode ? (
            <div style={{ display: "flex", height: "100%" }}>
              <div style={{ width: 240, background: "var(--surface)", borderRight: "1px solid var(--border)", padding: "24px 16px", flexShrink: 0 }}>
                <ResumeStepper currentStep={step} setCurrentStep={setStep} />
              </div>
              <div style={{ flex: 1, overflow: "hidden" }}>
                <ResumePreview />
              </div>
            </div>
          ) : showAI ? (
            <AIAssistantPanel context={aiContext} />
          ) : (
            <ResumePreview />
          )}
        </aside>

      </div>
    </div>
  );
}