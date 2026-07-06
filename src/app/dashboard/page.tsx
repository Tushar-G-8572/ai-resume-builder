"use client";

import { createResume, getAllResumes } from "@/apis/resume.api";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FileText,
  Plus,
  Clock,
  Edit3,
  Eye,
  Loader2,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";

interface ResumeCard {
  _id: string;
  title: string;
  updatedAt: string;
  personalInfo?: { fullname?: string; jobTitle?: string };
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function SkeletonCard() {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="skeleton" style={{ height: 16, width: "60%" }} />
      <div className="skeleton" style={{ height: 13, width: "40%" }} />
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <div className="skeleton" style={{ height: 32, width: 80, borderRadius: 8 }} />
        <div className="skeleton" style={{ height: 32, width: 80, borderRadius: 8 }} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [resumes, setResumes] = useState<ResumeCard[]>([]);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchResumes() {
      try {
        const  data  = await getAllResumes();
        // console.log("Fetched resumes:", data);
        setResumes(data || []);
        // console.log("Resumes set in state:", data?.data || []);
      } catch (error) {
        console.error("Error fetching resumes:", error);
        // ignore – user may have no resumes or endpoint may differ
        setResumes([]);
      } finally {
        setLoading(false);
      }
    }
    fetchResumes();
  }, []);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await createResume();
      router.push(`/resume/${res._id}/edit`);
    } catch(error) {
      console.error("Error creating resume:", error);
      toast.error("Could not create resume. Please try again.");
      setCreating(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Header */}
      <header
        style={{
          background: "var(--surface)",
          borderBottom: "1px solid var(--border)",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "0 24px",
            height: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div className="flex items-center gap-2">
            <FileText size={18} style={{ color: "var(--accent)" }} />
            <span style={{ fontWeight: 700, fontSize: 15, color: "var(--primary-text)" }}>
              ResumeAI
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="btn btn-ghost btn-sm"
              style={{ color: "var(--secondary-text)" }}
              onClick={async () => {
                await api.post("/api/auth/logout").catch(() => {});
                router.push("/auth/login");
              }}
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
        {/* Hero Row */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            marginBottom: 36,
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
              Resume Dashboard
            </h1>
            <p style={{ color: "var(--secondary-text)", fontSize: 14 }}>
              {loading
                ? "Loading your resumes..."
                : resumes.length === 0
                ? "No resumes yet — create your first one."
                : `${resumes.length} resume${resumes.length > 1 ? "s" : ""} · Click to edit`}
            </p>
          </div>
          <button
            id="create-resume-btn"
            className="btn btn-accent"
            onClick={handleCreate}
            disabled={creating}
          >
            {creating ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Plus size={15} />
            )}
            {creating ? "Creating..." : "New Resume"}
          </button>
        </div>

        {/* Resume Grid */}
        {loading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 16,
            }}
          >
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          /* Empty State */
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 24px",
              textAlign: "center",
              background: "var(--surface)",
              border: "1px dashed var(--border)",
              borderRadius: 16,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 14,
                background: "var(--muted)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
              }}
            >
              <FileText size={26} style={{ color: "var(--secondary-text)" }} />
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
              No resumes yet
            </h3>
            <p style={{ color: "var(--secondary-text)", fontSize: 14, marginBottom: 24, maxWidth: 320 }}>
              Create your first resume and let AI help you write compelling, ATS-optimized content.
            </p>
            <button className="btn btn-accent" onClick={handleCreate} disabled={creating}>
              {creating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              Create your first resume
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 16,
            }}
          >
            {resumes.map((resume) => (
              <ResumeCardItem key={resume._id} resume={resume} router={router} />
            ))}

            {/* Create new card */}
            <button
              className="card card-hover"
              onClick={handleCreate}
              disabled={creating}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 160,
                border: "1.5px dashed var(--border)",
                background: "transparent",
                gap: 10,
                cursor: creating ? "not-allowed" : "pointer",
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: "var(--accent-light)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Plus size={18} style={{ color: "var(--accent)" }} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 500, color: "var(--secondary-text)" }}>
                New resume
              </span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function ResumeCardItem({
  resume,
  router,
}: {
  resume: ResumeCard;
  router: ReturnType<typeof useRouter>;
}) {
  const title =
    resume.personalInfo?.fullname ||
    resume.title ||
    "Untitled Resume";

  const subtitle = resume.personalInfo?.jobTitle || "No job title";

  return (
    <div
      className="card card-hover fade-in"
      style={{ display: "flex", flexDirection: "column", gap: 0 }}
    >
      {/* Top */}
      <div style={{ flex: 1, marginBottom: 16 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: "var(--muted)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 12,
          }}
        >
          <FileText size={16} style={{ color: "var(--secondary-text)" }} />
        </div>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 3, color: "var(--primary-text)" }}>
          {title}
        </h3>
        <p style={{ fontSize: 13, color: "var(--secondary-text)", marginBottom: 8 }}>
          {subtitle}
        </p>
        <div
          className="flex items-center gap-1"
          style={{ color: "var(--secondary-text)", fontSize: 12 }}
        >
          <Clock size={11} />
          <span>Updated {formatDate(resume.updatedAt)}</span>
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid var(--border)",
          paddingTop: 14,
          display: "flex",
          gap: 8,
        }}
      >
        <button
          className="btn btn-outline btn-sm"
          style={{ flex: 1 }}
          onClick={() => router.push(`/resume/${resume._id}/edit`)}
        >
          <Edit3 size={13} />
          Edit
        </button>
        <button
          className="btn btn-ghost btn-sm"
          style={{ color: "var(--secondary-text)" }}
          onClick={() => router.push(`/resume/${resume._id}/edit?step=8`)}
        >
          <Eye size={13} />
        </button>
      </div>
    </div>
  );
}