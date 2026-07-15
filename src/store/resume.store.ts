import { create } from "zustand";

export interface PersonalInfo {
  fullname: string;
  title: string;
  email: string;
  mobile: string;
  location: string;
  linkedin: string;
  github: string; 
  portfolio: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Project {
  id: string;
  title: string;
  githubUrl: string;
  liveUrl: string;
  techStack: string[];
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  institute: string;
  startDate: string;
  endDate: string;
  cgpa: string;
}

export interface ATSAnalysis {
  atsScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}

export interface ResumeData {
  _id?: string;
  title: string;
  personalInfo: Partial<PersonalInfo>;
  summary: string;
  workExperience: WorkExperience[];
  projects: Project[];
  skills: string[];
  education: Education[];
  atsAnalysis?: ATSAnalysis | null;
}

type SaveStatus = "saved" | "saving" | "error" | "idle";

interface ResumeStore {
  resume: ResumeData;
  saveStatus: SaveStatus;

  setResume: (resume: ResumeData) => void;
  updateSection: <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => void;
  setSaveStatus: (status: SaveStatus) => void;

  // Legacy compat
  updateResume: <K extends keyof ResumeData>(section: K, value: ResumeData[K]) => void;
}

const defaultResume: ResumeData = {
  title: "",
  personalInfo: {},
  summary: "",
  workExperience: [],
  projects: [],
  skills: [],
  education: [],
};

export const useResumeStore = create<ResumeStore>((set) => ({
  resume: defaultResume,
  saveStatus: "idle",

  setResume: (resume) => set({ resume }),

  updateSection: (key, value) =>
    set((state) => ({
      resume: { ...state.resume, [key]: value },
    })),

  setSaveStatus: (saveStatus) => set({ saveStatus }),

  // Kept for backward compat with existing form components
  updateResume: (section, value) =>
    set((state) => ({
      resume: { ...state.resume, [section]: value },
    })),
}));