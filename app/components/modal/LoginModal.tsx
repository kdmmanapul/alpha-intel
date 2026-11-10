"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FaDiscord } from "react-icons/fa";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import RegisterModalContent from "./RegisterModal";
import ForgotPasswordModalContent from "./ForgotPasswordModal";
import SuccessModalContent from "./SuccessModal";
import EmailConfirmationPendingModal from "./EmailConfirmationPendingModal";
import { loginSchema, type LoginFormData } from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";
import { launchOAuth } from "@/lib/auth/oauth";
import { isAppleSignInEnabled, OAUTH_PROVIDER_LABEL, type OAuthProviderId } from "@/lib/auth/providers";
import AppleSignInButton from "../button/AppleSignInButton";
import { isEmailNotConfirmedError } from "@/lib/auth/email";
import { isSafeLocalPath } from "@/lib/native/runtime";
import { useAuthContext } from "@/app/components/auth/AuthProvider";

interface LoginModalContentProps {
  onClose: () => void;
  next?: string;
}

export default function LoginModalContent({ onClose, next }: LoginModalContentProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const { openModal, closeModal } = useModal();
  const pathname = usePathname();
  const router = useRouter();
  const { refreshSession } = useAuthContext();
  const supabase = createClient();
  const returnPath = isSafeLocalPath(next || pathname);
  const appleEnabled = isAppleSignInEnabled();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const handleOAuthLogin = async (provider: OAuthProviderId) => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      return;
    }
    setAuthError(null);
    try {
      await launchOAuth({ supabase, provider, next: returnPath });
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : `Unable to start ${OAUTH_PROVIDER_LABEL[provider]} login`,
      );
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      return;
    }
    setAuthError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      if (isEmailNotConfirmedError(error)) {
        const normalizedEmail = data.email.trim().toLowerCase();
        onClose();
        openModal({
          component: (
            <EmailConfirmationPendingModal
              email={normalizedEmail}
              next={returnPath}
              onClose={closeModal}
            />
          ),
          maxWidth: "440px",
        });
        return;
      }
      setAuthError(error.message);
      return;
    }

    await refreshSession();
    onClose();
    if (returnPath !== pathname) {
      router.replace(returnPath);
      router.refresh();
      return;
    }
    openModal({
      component: (
        <SuccessModalContent
          onClose={closeModal}
          message="You have successfully logged in!"
          buttonText="OK"
        />
      ),
      maxWidth: "fit-content",
    });
  };

  return (
    <>
      {/* Logo and Title */}
      <div className="mb-[20px] text-center">
        <div className="flex items-center flex-col justify-center ">
          <Image
            src="/images/ai_mini_logo.png"
            alt="AI Alpha Intel Logo"
            width={40}
            height={22}
            className="object-contain w-[42px] h-auto mb-[18px]"
          />
          <span className="mb-[6px] text-2xl font-bold text-center font-space-grotesk text-[#F3F4F6]">
            Login
          </span>
          <p className="text-xs font-space-grotesk text-[#9CA3AF] font-normal">
            Enter your email below to login to your account.
          </p>
        </div>
      </div>

      {/* Discord OAuth Button */}
      <button
        type="button"
        onClick={() => handleOAuthLogin("discord")}
        disabled={isSubmitting}
        className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#5865F2] hover:bg-[#4752C4] transition-colors text-white font-medium text-sm disabled:opacity-50 ${appleEnabled ? "mb-3" : "mb-4"}`}>
<FaDiscord size={20} />
        Continue with Discord
      </button>

      {/* Sign in with Apple (App Store guideline 4.8), same size as Discord. */}
      {appleEnabled && (
        <AppleSignInButton
          onClick={() => handleOAuthLogin("apple")}
          disabled={isSubmitting}
          className="mb-4"
        />
      )}

      {/* Divider */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1 h-px bg-gray-700"></div>
        <span className="text-sm text-gray-400">or</span>
        <div className="flex-1 h-px bg-gray-700"></div>
      </div>

      {/* Auth Error */}
      {authError && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {authError}
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Email Field */}
        <Input
          type="email"
          id="email"
          placeholder="Email"
          register={register("email")}
          error={errors.email}
          className="mb-[16px]"
        />

        {/* Password Field */}
        <div>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              id="password"
              placeholder="Password"
              register={register("password")}
              error={errors.password}
              className="pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              )}
            </button>
          </div>
          <Link
            href="/forgot-password"
            className="inline-block text-sm text-left font-space-grotesk text-[#9CA3AF] font-normal mt-[8px]"
            onClick={(e) => {
              e.preventDefault();
              onClose();
              openModal({
                component: <ForgotPasswordModalContent onClose={closeModal} />,
                maxWidth: "440px",
              });
            }}>
            Forgot password?
          </Link>
        </div>

        {/* Sign In Button */}
        <PrimaryButton type="submit" className="mt-[20px]" disabled={isSubmitting}>
          {isSubmitting ? "Signing In..." : "Sign In"}
        </PrimaryButton>
      </form>

      {/* Sign Up Link */}
      <p className="mt-[20px] text-center text-sm font-space-grotesk text-[#9CA3AF] font-normal">
        Already have an account?{" "}
        <button
          onClick={(e) => {
            e.preventDefault();
            onClose();
            openModal({
              component: <RegisterModalContent onClose={closeModal} />,
              maxWidth: "540px",
            });
          }}
          className="ml-1.5 font-medium hover:text-decoration-none text-[#A2FF00] underline">
          Sign Up
        </button>
      </p>
    </>
  );
}
