import { api } from "@/lib/axios";

export const loginUser = async (
  email: string,
  password: string
) => {
  const { data } = await api.post(
    "/api/auth/login",
    {
      email,
      password,
    }
  );

  return data;
};

export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const { data } = await api.post(
    "/api/auth/register",
    {
      name,
      email,
      password,
    }
  );

  return data;
};