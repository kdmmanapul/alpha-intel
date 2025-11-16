"use client";

import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import LoginModalContent from "./LoginModal";
import SuccessModalContent from "./SuccessModal";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/lib/validations/auth";

interface ForgotPasswordModalContentProps {
  onClose: () => void;
}

export default function ForgotPasswordModalContent({ onClose }: ForgotPasswordModalContentProps) {
  const { openModal, closeModal } = useModal();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  return (
    <>
      {/* Back button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          onClose();
          // Open login modal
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

      {/* Forgot Password Form */}
      <form
        className=""
        onSubmit={handleSubmit(async (data) => {
          try {
            // Handle forgot password logic here
            console.log("Forgot password data:", data); // Remove this when implementing actual API call
            // Example: const response = await sendPasswordResetLink(data.email);
            // Example API call:
            // const response = await fetch("/api/auth/forgot-password", {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify(data),
            // });
            // if (!response.ok) throw new Error("Failed to send reset link");

            // After successful send:
            onClose();
            openModal({
              component: (
                <SuccessModalContent
                  onClose={closeModal}
                  message="Password reset link has been sent to your email!"
                  buttonText="OK"
                  onButtonClick={async () => {
                    // Optional: Add any additional logic after success
                    // Example: redirect to login, show notification, etc.
                    console.log("Password reset link sent successfully");
                  }}
                />
              ),
              maxWidth: "fit-content",
            });
          } catch (error) {
            // Handle error (you can show error toast/modal here)
            console.error("Forgot password error:", error);
          }
        })}>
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
