"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import LoginModalContent from "./LoginModal";
import SuccessModalContent from "./SuccessModal";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";
import { getEmailAuthRedirect, getEmailDeliveryError } from "@/lib/auth/email";

interface ForgotPasswordModalContentProps {
  onClose: () => void;
}

export default function ForgotPasswordModalContent({ onClose }: ForgotPasswordModalContentProps) {
  const [authError, setAuthError] = useState<string | null>(null);
  const { openModal, closeModal } = useModal();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      return;
    }
    setAuthError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: getEmailAuthRedirect({ flow: "recovery", next: "/auth/reset-password" }),
    });

    if (error) {
      setAuthError(getEmailDeliveryError(error));
      return;
    }

    onClose();
    openModal({
      component: (
        <SuccessModalContent
          onClose={closeModal}
          message="Password reset link has been sent to your email!"
          buttonText="OK"
        />
      ),
      maxWidth: "fit-content",
    });
  };

  return (
    <>
      {/* Back button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          onClose();
          openModal({
            component: <LoginModalContent onClose={closeModal} />,
            maxWidth: "440px",
          });
        }}
        className="absolute top-4 left-4 text-gray-400 hover:text-white transition-colors"
        aria-label="Back to login">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
      </button>

      {/* Logo and Title */}
      <div className="mb-[20px] mt-[40px] text-center">
        <div className="flex items-center flex-col justify-center ">
          <Image
            src="/images/ai_mini_logo.png"
            alt="AI Alpha Intel Logo"
            width={40}
            height={22}
            className="object-contain w-[42px] h-auto mb-[18px]"
          />
          {/* Lock Icon */}
          <Image
            src="/images/lock_icon.png"
            alt="Lock Icon"
            width={78}
            height={78}
            className="object-contain w-[78px] h-[78px] mb-[18px]"
          />
          <p className="text-sm font-space-grotesk text-white font-normal text-center max-w-[280px] mx-auto">
            Enter your email and we&apos;ll send you link to get back into your account.
          </p>
        </div>
      </div>

      {/* Auth Error */}
      {authError && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {authError}
        </div>
      )}

      {/* Forgot Password Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Email Field */}
        <Input
          type="email"
          id="email"
          placeholder="Email"
          register={register("email")}
          error={errors.email}
          className="mb-[20px]"
        />

        {/* Send Link Button */}
        <PrimaryButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send Link"}
        </PrimaryButton>
      </form>
    </>
  );
}
