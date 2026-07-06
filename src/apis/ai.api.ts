import { api } from "@/lib/axios";

export const generateSummary = async (payload: {
  experienceLevel: string;
  skills: string[];
  jobTitle: string;
}) => {
  const { data } = await api.post("/api/ai/generate-summary", payload);
  return data?.data?.summary || data?.data || "";
};

export const generateExperience = async (payload: {
  experienceLevel: string;
  yearsOfExperience: number;
  techStack: string[];
  jobRole: string;
}) => {
  const { data } = await api.post("/api/ai/generate-experience", payload);
  return data?.data?.workExperienceDescription || data?.data || "";
};

export const generateSkills = async (payload: {
  experienceLevel: string;
  jobTitle: string;
}) => {
  const { data } = await api.post("/api/ai/generate-skills", payload);
  return data?.data?.skills || data?.data || "";
};

export const generateProjectDescription = async (payload: {
  techStack: string[];
  experienceLevel: string;
  jobTitle: string;
}) => {
  const { data } = await api.post(
    "/api/ai/generate-project-description",
    payload
  );
  return data?.data?.description || data?.data || "";
};

export const getATSScore = async (resumeText: string) => {
  const { data } = await api.post("/api/ai/ats-score", { resumeText });
  return data?.data?.atsScore || data?.data || "";
};