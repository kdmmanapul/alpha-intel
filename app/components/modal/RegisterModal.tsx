"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import LoginModalContent from "./LoginModal";
import SuccessModalContent from "./SuccessModal";
import { registerSchema, type RegisterFormData } from "@/lib/validations/auth";

interface RegisterModalContentProps {
  onClose: () => void;
}

export default function RegisterModalContent({ onClose }: RegisterModalContentProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const { openModal, closeModal } = useModal();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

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
          <span className=" text-2xl font-bold text-center font-space-grotesk text-[#F3F4F6]">
            Create Account
          </span>
        </div>
      </div>

      {/* Register Form */}
      <form
        className=""
        onSubmit={handleSubmit(async (data) => {
          try {
            // Handle registration logic here
            console.log("Registration data:", data); // Remove this when implementing actual API call
            // Example: const response = await registerUser(data.name, data.email, data.password);
            // Example API call:
            // const response = await fetch("/api/auth/register", {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify(data),
            // });
            // if (!response.ok) throw new Error("Registration failed");

            // After successful registration:
            onClose();
            openModal({
              component: (
                <SuccessModalContent
                  onClose={closeModal}
                  message="Your account has been created successfully!"
                  buttonText="OK"
                  onButtonClick={async () => {
                    // Optional: Add any additional logic after success
                    // Example: redirect to dashboard, send welcome email, etc.
                    console.log("Registration successful, redirecting...");
                  }}
                />
              ),
              maxWidth: "fit-content",
            });
          } catch (error) {
            // Handle error (you can show error toast/modal here)
            console.error("Registration error:", error);
          }
        })}>
        {/* Name Field */}
        <Input
          type="text"
          id="name"
          placeholder="Name"
          register={register("name")}
          error={errors.name}
          className="mb-[16px]"
        />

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
        <div className="mb-[16px]">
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
        </div>

        {/* Password Confirmation Field */}
        <div className="mb-[16px]">
          <div className="relative">
            <Input
              type={showPasswordConfirmation ? "text" : "password"}
              id="confirmPassword"
              placeholder="Password Confirmation"
              register={register("confirmPassword")}
              error={errors.confirmPassword}
              className="pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
              aria-label={showPasswordConfirmation ? "Hide password" : "Show password"}>
              {showPasswordConfirmation ? (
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
        </div>

        {/* Terms and Privacy Policy */}
        <p className="text-sm font-space-grotesk text-[#9CA3AF] font-normal mb-[20px] text-center max-w-[200px] mx-auto">
          By signing up, you agree to our{" "}
          <Link
            href="/terms"
            className="hover:text-decoration-none underline"
            onClick={(e) => {
              e.preventDefault();
              onClose();
              window.location.href = "/terms";
            }}>
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="hover:text-decoration-none underline"
            onClick={(e) => {
              e.preventDefault();
              onClose();
              window.location.href = "/privacy";
            }}>
            Privacy Policy
          </Link>
          .
        </p>

        {/* Sign Up Button */}
        <PrimaryButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating Account..." : "Sign Up"}
        </PrimaryButton>
      </form>

      {/* Log In Link */}
      <p className="mt-[20px] text-center text-sm font-space-grotesk text-[#9CA3AF] font-normal">
        Already have an account?{" "}
        <button
          onClick={(e) => {
            e.preventDefault();
            onClose();
            // Open login modal
            openModal({ component: <LoginModalContent onClose={closeModal} />, maxWidth: "440px" });
          }}
          className="ml-1.5 font-medium hover:text-decoration-none text-[#A2FF00] underline">
          Log in
        </button>
      </p>
    </>
  );
}

