import { api } from "@/lib/axios";

export const createResume = async () => {
  console.log("createResume called");
  const { data } = await api.post("/api/resume/create");
  return data;
};

export const getResume = async (resumeId: string) => {
  const { data } = await api.get(`/api/resume/${resumeId}`);
  return data?.data?.resume || data?.data || data;
};

export const updateResume = async (id: string, payload: any) => {
  console.log(payload)
  const { data } = await api.patch(`/api/resume/${id}`, payload);
  console.log("updatedResumeData",data)
  return data?.data?.updatedResume || data?.data || data;
};

export const getAllResumes = async () => {
  // console.log('get all resume called');
  const { data } = await api.get("/api/resume");
  // console.log(data);
  return data?.data;
};
