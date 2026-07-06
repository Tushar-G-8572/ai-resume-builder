"use client";

import { useResumeStore, WorkExperience, Project, Education } from "@/store/resume.store";
import { Download, ExternalLink,Mail, MapPin, Phone } from "lucide-react";
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";

export default function ResumePreview() {
  const { resume } = useResumeStore();
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `${resume.personalInfo?.fullName || "Resume"}_Resume`,
  });

  const p = resume.personalInfo || {};

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "var(--muted)" }}>
      {/* Top Bar */}
      <div style={{ 
        padding: "12px 20px", 
        background: "var(--surface)", 
        borderBottom: "1px solid var(--border)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        position: "sticky",
        top: 0,
        zIndex: 10
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 600 }}>Live Preview</h3>
        <button className="btn btn-outline btn-sm" onClick={handlePrint}>
          <Download size={14} />
          Download PDF
        </button>
      </div>

      {/* Document Container */}
      <div style={{ flex: 1, overflowY: "auto", padding: "32px 20px", display: "flex", justifyContent: "center" }}>
        
        {/* A4 Page */}
        <div 
          ref={componentRef}
          className="resume-doc"
          style={{ 
            width: "100%", 
            maxWidth: "210mm", 
            minHeight: "297mm", 
            background: "#fff", 
            boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
            padding: "20mm", // Standard resume margins
            margin: "0 auto",
          }}
        >
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <h1 style={{ marginBottom: 4 }}>{p.fullName || "Your Name"}</h1>
            {p.jobTitle && <div style={{ fontSize: "12pt", color: "#444", marginBottom: 8 }}>{p.jobTitle}</div>}
            
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 16px", fontSize: "10pt", color: "#555" }}>
              {p.email && (
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Mail size={12} /> {p.email}
                </span>
              )}
              {p.phone && (
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Phone size={12} /> {p.phone}
                </span>
              )}
              {p.location && (
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <MapPin size={12} /> {p.location}
                </span>
              )}
              {/* {p.linkedin && (
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Linkedin size={12} /> {p.linkedin.replace(/https?:\/\/(www\.)?/, '')}
                </span>
              )} */}
              {/* {p.github && (
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Github size={12} /> {p.github.replace(/https?:\/\/(www\.)?/, '')}
                </span>
              )} */}
              {p.portfolio && (
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <ExternalLink size={12} /> {p.portfolio.replace(/https?:\/\/(www\.)?/, '')}
                </span>
              )}
            </div>
          </div>

          {/* Summary */}
          {resume.summary && (
            <div style={{ marginBottom: 16 }}>
              <h2>Professional Summary</h2>
              <p style={{ textAlign: "justify", whiteSpace: "pre-wrap" }}>
                {resume.summary}
              </p>
            </div>
          )}

          {/* Experience */}
          {resume.workExperience?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <h2>Experience</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {resume.workExperience.map((exp: WorkExperience, i: number) => (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <h3>{exp.position}</h3>
                      <span style={{ fontSize: "10pt", fontWeight: 600 }}>{exp.startDate} – {exp.endDate}</span>
                    </div>
                    <div style={{ fontStyle: "italic", marginBottom: 6 }}>{exp.company}</div>
                    {exp.description && (
                      <p style={{ whiteSpace: "pre-wrap" }}>{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {resume.projects?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <h2>Projects</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {resume.projects.map((proj: Project, i: number) => (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <h3>{proj.title}</h3>
                      <span style={{ fontSize: "10pt" }}>
                        {[
                          proj.liveUrl && <span key="live">Live</span>,
                          proj.githubUrl && <span key="git">GitHub</span>
                        ].filter(Boolean).reduce((prev, curr) => [prev, " | ", curr] as React.ReactNode[], [])}
                      </span>
                    </div>
                    {proj.techStack?.length > 0 && (
                      <div style={{ fontSize: "10pt", fontStyle: "italic", marginBottom: 4 }}>
                        {proj.techStack.join(", ")}
                      </div>
                    )}
                    {proj.description && (
                      <p style={{ whiteSpace: "pre-wrap" }}>{proj.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {resume.skills?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <h2>Skills</h2>
              <p>{resume.skills.join(" • ")}</p>
            </div>
          )}

          {/* Education */}
          {resume.education?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <h2>Education</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {resume.education.map((edu: Education, i: number) => (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <h3 style={{ margin: 0 }}>{edu.institute}</h3>
                      <span style={{ fontSize: "10pt", fontWeight: 600 }}>{edu.startYear} – {edu.endYear}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>{edu.degree}</span>
                      {edu.cgpa && <span>GPA: {edu.cgpa}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}