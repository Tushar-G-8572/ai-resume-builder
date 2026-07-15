"use client";

import { useForm } from "react-hook-form";
import { useResumeStore, PersonalInfo } from "@/store/resume.store";
import { updateResume as apiUpdateResume } from "@/apis/resume.api";
import { useParams } from "next/navigation";
import { useEffect, useCallback, useRef } from "react";
import { updateResume } from "@/apis/resume.api";

import {
  User, Mail, Phone, MapPin, Globe, Briefcase,
} from "lucide-react";


const fields: {
  key: keyof PersonalInfo;
  label: string;
  placeholder: string;
  type?: string;
  icon: React.ReactNode;
}[] = [
  { key: "fullname", label: "Full Name", placeholder: "Jane Smith", icon: <User size={14} /> },
  // { key: "title", label: "Job Title", placeholder: "Senior Software Engineer", icon: <Briefcase size={14} /> },
  { key: "email", label: "Email", placeholder: "jane@example.com", type: "email", icon: <Mail size={14} /> },
  { key: "mobile", label: "Phone", placeholder: "+1 234 567 8900", icon: <Phone size={14} /> },
  { key: "location", label: "Location", placeholder: "San Francisco, CA", icon: <MapPin size={14} /> },
  // { key: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/janesmith", icon: <Linkedin size={14} /> },
  // { key: "github", label: "GitHub", placeholder: "github.com/janesmith", icon: <Github size={14} /> },
  { key: "portfolio", label: "Portfolio", placeholder: "janesmith.dev", icon: <Globe size={14} /> },
];

export default function PersonalForm() {
  const params = useParams();
  const resumeId = params?.resumeId as string;
  const { resume, updateSection, setSaveStatus } = useResumeStore();

  const { register, handleSubmit, reset, watch } = useForm<PersonalInfo>({
    defaultValues: resume.personalInfo as PersonalInfo,
  });

  // Sync store → form when resume loads
  useEffect(() => {
    console.log("Syncing form with store:", resume.personalInfo);
    if (resume.personalInfo && Object.keys(resume.personalInfo).length > 0) {
      reset(resume.personalInfo as PersonalInfo);
    }
  }, [resume.personalInfo, reset]);


  const handleUpdateProfile = async (data: PersonalInfo) => {
    updateSection("personalInfo", data);
    if (!resumeId) return;

    setSaveStatus("saving");
    try {
      await apiUpdateResume(resumeId, { personalInfo: data });
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  };
  
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback(
    async (data: PersonalInfo) => {
      updateSection("personalInfo", data);
      if (!resumeId) return;
      setSaveStatus("saving");
      try {
        await apiUpdateResume(resumeId, { personalInfo: data });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    },
    [updateSection, setSaveStatus]
  );

  // Debounced autosave
  const values = watch();
  const valuesRef = useRef(values);
  valuesRef.current = values;

  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      handleSubmit(save)();
    }, 1200);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(values)]);

  return (
    <form
      onSubmit={handleSubmit(handleUpdateProfile)}
      id="personal-form"
      style={{ display: "flex", flexDirection: "column", gap: 0 }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
        }}
        className="personal-grid"
      >
        {fields.map(({ key, label, placeholder, type, icon }) => (
          <div className="field" key={key}>
            <label className="label" htmlFor={`personal-${key}`}>
              {label}
            </label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: 11,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--secondary-text)",
                  pointerEvents: "none",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {icon}
              </span>
              <input
                id={`personal-${key}`}
                type={type || "text"}
                className="input-base"
                placeholder={placeholder}
                style={{ paddingLeft: 34 }}
                {...register(key)}
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        className="btn  btn-outline"
        style={{ backgroundColor: "#222", color:'white', marginTop:"20px" }}
      >
        Apply Info
      </button>

      <style>{`
        @media (max-width: 640px) {
          .personal-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </form>

  );
}