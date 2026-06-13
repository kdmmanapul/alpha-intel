"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "@/app/components/form/Input";
import PrimaryButton from "@/app/components/button/PrimaryButton";
import { resetPasswordSchema, type ResetPasswordFormData } from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";
import { useModal } from "@/app/components/modal/ModalProvider";
import ForgotPasswordModalContent from "@/app/components/modal/ForgotPasswordModal";

type PageState = "loading" | "ready" | "success" | "error";

function getUserFriendlyError(errorMessage: string): string {
  const lowerMessage = errorMessage.toLowerCase();

  if (lowerMessage.includes("pkce") || lowerMessage.includes("code verifier")) {
    return "This reset link must be opened in the same browser where you requested it. Please request a new password reset link.";
  }

  if (lowerMessage.includes("expired") || lowerMessage.includes("invalid")) {
    return "This reset link has expired or is no longer valid. Please request a new password reset link.";
  }

  if (lowerMessage.includes("already been used")) {
    return "This reset link has already been used. Please request a new one if you need to reset your password again.";
  }

  return "Something went wrong. Please request a new password reset link and try again.";
}

export default function ResetPasswordPage() {
  const [pageState, setPageState] = useState<PageState>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const { openModal, closeModal } = useModal();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    const exchangeCodeForSession = async () => {
      if (!supabase) {
        setErrorMessage("We're having trouble connecting. Please try again later.");
        setPageState("error");
        return;
      }

      const searchParams = new URLSearchParams(window.location.search);
      const code = searchParams.get("code");
      const recoverySession = searchParams.get("recovery_session") === "true";

      if (recoverySession) {
        const { data: existingUser } = await supabase.auth.getUser();
        if (existingUser.user) {
          window.history.replaceState({}, "", "/auth/reset-password");
          setPageState("ready");
          return;
        }
      }

      if (!code) {
        setErrorMessage("This link appears to be incomplete. Please use the full link from your email or request a new one.");
        setPageState("error");
        return;
      }

      try {
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) {
          setErrorMessage(getUserFriendlyError(error.message));
          setPageState("error");
          return;
        }

        window.history.replaceState({}, "", "/auth/reset-password");
        setPageState("ready");
      } catch {
        setErrorMessage("Something went wrong. Please request a new password reset link and try again.");
        setPageState("error");
      }
    };

    exchangeCodeForSession();
  }, [supabase]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!supabase) {
      setErrorMessage("We're having trouble connecting. Please try again later.");
      return;
    }

    setErrorMessage(null);

    try {
      const { error } = await supabase.auth.updateUser({
        password: data.password,
      });

      if (error) {
        if (error.message.toLowerCase().includes("same as")) {
          setErrorMessage("Your new password must be different from your current password.");
        } else {
          setErrorMessage("Unable to update your password. Please try again.");
        }
        return;
      }

      const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
      if (signOutError) {
        setErrorMessage("Your password changed, but we could not close the recovery session. Please close and reopen Alpha Intel before logging in.");
        return;
      }
      setPageState("success");
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    }
  };

  const handleGoToLogin = () => {
    router.push("/");
  };

  const renderPasswordToggleButton = (show: boolean, onToggle: () => void) => (
    <button
      type="button"
      onClick={onToggle}
      className="text-gray-400 hover:text-gray-300 transition-colors"
      aria-label={show ? "Hide password" : "Show password"}
    >
      {show ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  );

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-8">
      <div
        className="w-full max-w-[440px] p-8 rounded-2xl"
        style={{
          background: "linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        {/* Loading State */}
        {pageState === "loading" && (
          <div className="text-center py-8">
            <div className="flex items-center justify-center mb-4">
              <div className="w-8 h-8 border-2 border-[#A2FE00] border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-sm font-space-grotesk text-[#9CA3AF]">
              Verifying your reset link...
            </p>
          </div>
        )}

        {/* Error State */}
        {pageState === "error" && (
          <div className="text-center">
            <div className="flex items-center flex-col justify-center mb-6">
              <Image
                src="/images/ai_mini_logo.png"
                alt="AI Alpha Intel Logo"
                width={40}
                height={22}
                className="object-contain w-[42px] h-auto mb-4"
              />
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              </div>
              <span className="text-xl font-bold text-white font-space-grotesk mb-2">
                Link Expired
              </span>
              <p className="text-sm font-space-grotesk text-[#9CA3AF] max-w-[280px]">
                {errorMessage}
              </p>
            </div>
            <PrimaryButton type="button" onClick={handleGoToLogin}>
              Go to Home
            </PrimaryButton>
            <button
              type="button"
              onClick={() => openModal({
                component: <ForgotPasswordModalContent onClose={closeModal} />,
                maxWidth: "440px",
              })}
              className="mt-4 text-sm font-medium text-[#A2FE00] hover:text-white"
            >
              Request a new reset link
            </button>
          </div>
        )}

        {/* Ready State - Form */}
        {pageState === "ready" && (
          <>
            <div className="mb-6 text-center">
              <div className="flex items-center flex-col justify-center">
                <Image
                  src="/images/ai_mini_logo.png"
                  alt="AI Alpha Intel Logo"
                  width={40}
                  height={22}
                  className="object-contain w-[42px] h-auto mb-4"
                />
                <Image
                  src="/images/lock_icon.png"
                  alt="Lock Icon"
                  width={78}
                  height={78}
                  className="object-contain w-[78px] h-[78px] mb-4"
                />
                <span className="text-2xl font-bold text-white font-space-grotesk mb-2">
                  Reset Password
                </span>
                <p className="text-sm font-space-grotesk text-[#9CA3AF] max-w-[280px]">
                  Enter your new password below.
                </p>
              </div>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)}>
              <Input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="New Password"
                register={register("password")}
                error={errors.password}
                className="mb-4"
                rightElement={
                  renderPasswordToggleButton(showPassword, () => setShowPassword(!showPassword))
                }
              />

              <Input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                placeholder="Confirm New Password"
                register={register("confirmPassword")}
                error={errors.confirmPassword}
                className="mb-6"
                rightElement={
                  renderPasswordToggleButton(showConfirmPassword, () => setShowConfirmPassword(!showConfirmPassword))
                }
              />

              <PrimaryButton type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Resetting..." : "Reset Password"}
              </PrimaryButton>
            </form>
          </>
        )}

        {/* Success State */}
        {pageState === "success" && (
          <div className="text-center">
            <div className="flex items-center flex-col justify-center mb-6">
              <Image
                src="/images/double_check_icon.png"
                alt="Success Icon"
                width={66}
                height={66}
                className="object-contain w-[66px] h-auto mb-4"
              />
              <span className="text-xl font-bold text-white font-space-grotesk mb-2">
                Password Reset!
              </span>
              <p className="text-sm font-space-grotesk text-[#9CA3AF] max-w-[280px]">
                Your password has been successfully updated. You can now log in with your new password.
              </p>
            </div>
            <PrimaryButton type="button" onClick={handleGoToLogin}>
              Go to Home
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}
