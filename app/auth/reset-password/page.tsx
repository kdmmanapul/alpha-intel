"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "@/app/components/form/Input";
import PrimaryButton from "@/app/components/button/PrimaryButton";
import { resetPasswordSchema, type ResetPasswordFormData } from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isValidToken, setIsValidToken] = useState<boolean | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      setIsValidToken(false);
      return;
    }

    const checkSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error || !session) {
        setAuthError("Invalid or expired reset link. Please request a new one.");
        setIsValidToken(false);
        return;
      }

      setIsValidToken(true);
    };

    checkSession();
  }, [supabase]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      return;
    }
    setAuthError(null);

    const { error } = await supabase.auth.updateUser({
      password: data.password,
    });

    if (error) {
      setAuthError(error.message);
      return;
    }

    setIsSuccess(true);
  };

  const handleBackToLogin = () => {
    router.push("/");
  };

  if (isValidToken === null) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#141614" }}>
        <div className="animate-pulse text-white font-space-grotesk">Verifying reset link...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#141614" }}>
      <div
        className="w-full max-w-[440px] p-8 rounded-2xl relative"
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        {isSuccess ? (
          <div className="text-center">
            <div className="flex items-center flex-col justify-center">
              <Image
                src="/images/ai_mini_logo.png"
                alt="AI Alpha Intel Logo"
                width={40}
                height={22}
                className="object-contain w-[42px] h-auto mb-[18px]"
              />
              <div className="w-[78px] h-[78px] mb-[18px] rounded-full bg-[#A2FE00]/20 flex items-center justify-center">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#A2FE00"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-white mb-2 font-space-grotesk">
                Password Reset Successful
              </h2>
              <p className="text-sm font-space-grotesk text-gray-400 mb-6 max-w-[280px]">
                Your password has been updated. You can now log in with your new password.
              </p>
            </div>
            <PrimaryButton type="button" onClick={handleBackToLogin}>
              Back to Login
            </PrimaryButton>
          </div>
        ) : (
          <>
            <div className="mb-[20px] text-center">
              <div className="flex items-center flex-col justify-center">
                <Image
                  src="/images/ai_mini_logo.png"
                  alt="AI Alpha Intel Logo"
                  width={40}
                  height={22}
                  className="object-contain w-[42px] h-auto mb-[18px]"
                />
                <Image
                  src="/images/lock_icon.png"
                  alt="Lock Icon"
                  width={78}
                  height={78}
                  className="object-contain w-[78px] h-[78px] mb-[18px]"
                />
                <h2 className="text-xl font-semibold text-white mb-2 font-space-grotesk">
                  Reset Your Password
                </h2>
                <p className="text-sm font-space-grotesk text-gray-400 max-w-[280px]">
                  Enter your new password below.
                </p>
              </div>
            </div>

            {authError && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {authError}
              </div>
            )}

            {!isValidToken ? (
              <div className="text-center">
                <PrimaryButton type="button" onClick={handleBackToLogin}>
                  Back to Login
                </PrimaryButton>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)}>
                <Input
                  type="password"
                  id="password"
                  placeholder="New Password"
                  register={register("password")}
                  error={errors.password}
                  className="mb-[16px]"
                />

                <Input
                  type="password"
                  id="confirmPassword"
                  placeholder="Confirm New Password"
                  register={register("confirmPassword")}
                  error={errors.confirmPassword}
                  className="mb-[20px]"
                />

                <PrimaryButton type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Resetting..." : "Reset Password"}
                </PrimaryButton>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
