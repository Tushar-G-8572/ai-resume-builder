"use client";

import { useForm } from "react-hook-form";
import { registerUser } from "@/apis/auth.api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, FileText, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>();

  const password = watch("password");

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      await registerUser(data.name, data.email, data.password);
      toast.success("Account created! Please sign in.");
      router.push("/auth/login");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const features = [
    "AI-powered resume writing assistant",
    "Real-time ATS compatibility scoring",
    "Professional ATS-friendly templates",
  ];

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "var(--bg)" }}
    >
      {/* Left Panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[420px] p-12"
        style={{
          background: "var(--primary-text)",
          color: "#fff",
          flexShrink: 0,
        }}
      >
        <div>
          <div className="flex items-center gap-2 mb-16">
            <FileText size={22} />
            <span style={{ fontWeight: 700, fontSize: 17 }}>ResumeAI</span>
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.3, marginBottom: 20 }}>
            Your AI-powered<br />career toolkit.
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {features.map((f) => (
              <div key={f} className="flex items-start gap-3">
                <CheckCircle2 size={18} style={{ color: "var(--success)", flexShrink: 0, marginTop: 1 }} />
                <span style={{ color: "#CBD5E1", fontSize: 14 }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ color: "#475569", fontSize: 13 }}>
          © 2025 ResumeAI. All rights reserved.
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div style={{ width: "100%", maxWidth: 420 }}>
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <FileText size={20} style={{ color: "var(--accent)" }} />
            <span style={{ fontWeight: 700, fontSize: 16 }}>ResumeAI</span>
          </div>

          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
              Create your account
            </h1>
            <p style={{ color: "var(--secondary-text)", fontSize: 14 }}>
              Already have an account?{" "}
              <Link
                href="/auth/login"
                style={{ color: "var(--accent)", fontWeight: 500, textDecoration: "none" }}
              >
                Sign in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Name */}
            <div className="field">
              <label className="label" htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                type="text"
                className="input-base"
                placeholder="Jane Smith"
                {...register("name", {
                  required: "Name is required",
                  minLength: { value: 2, message: "Min 2 characters" },
                })}
              />
              {errors.name && (
                <span className="field-error">{errors.name.message}</span>
              )}
            </div>

            {/* Email */}
            <div className="field">
              <label className="label" htmlFor="reg-email">Email address</label>
              <input
                id="reg-email"
                type="email"
                className="input-base"
                placeholder="you@example.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email" },
                })}
              />
              {errors.email && (
                <span className="field-error">{errors.email.message}</span>
              )}
            </div>

            {/* Password */}
            <div className="field">
              <label className="label" htmlFor="reg-password">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  className="input-base"
                  placeholder="Min 6 characters"
                  style={{ paddingRight: 44 }}
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Min 6 characters" },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--secondary-text)",
                    display: "flex",
                    alignItems: "center",
                    padding: 0,
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <span className="field-error">{errors.password.message}</span>
              )}
            </div>

            {/* Confirm Password */}
            <div className="field">
              <label className="label" htmlFor="reg-confirm">Confirm password</label>
              <input
                id="reg-confirm"
                type="password"
                className="input-base"
                placeholder="Repeat your password"
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (v) => v === password || "Passwords do not match",
                })}
              />
              {errors.confirmPassword && (
                <span className="field-error">{errors.confirmPassword.message}</span>
              )}
            </div>

            <button
              type="submit"
              id="register-submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ marginTop: 8, width: "100%" }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}