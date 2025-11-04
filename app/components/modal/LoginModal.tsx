"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import RegisterModalContent from "./RegisterModal";
import ForgotPasswordModalContent from "./ForgotPasswordModal";
import SuccessModalContent from "./SuccessModal";
import { loginSchema, type LoginFormData } from "@/lib/validations/auth";

interface LoginModalContentProps {
  onClose: () => void;
}

export default function LoginModalContent({ onClose }: LoginModalContentProps) {
  const [showPassword, setShowPassword] = useState(false);
  const { openModal, closeModal } = useModal();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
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
          <span className="mb-[6px] text-2xl font-bold text-center font-space-grotesk text-[#F3F4F6]">
            Login
          </span>
          <p className="text-xs font-space-grotesk text-[#9CA3AF] font-normal">
            Enter your email below to login to your account.
          </p>
        </div>
      </div>

      {/* Login Form */}
      <form
        className=""
        onSubmit={handleSubmit(async (data) => {
          try {
            // Handle login logic here
            console.log("Login data:", data); // Remove this when implementing actual API call
            // Example: const response = await loginUser(data.email, data.password);
            // Example API call:
            // const response = await fetch("/api/auth/login", {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify(data),
            // });
            // if (!response.ok) throw new Error("Login failed");

            // After successful login:
            onClose();
            openModal({
              component: (
                <SuccessModalContent
                  onClose={closeModal}
                  message="You have successfully logged in!"
                  buttonText="OK"
                  onButtonClick={async () => {
                    // Optional: Add any additional logic after success
                    // Example: redirect to dashboard, refresh user data, etc.
                    console.log("Login successful, redirecting...");
                  }}
                />
              ),
              maxWidth: "fit-content",
            });
          } catch (error) {
            // Handle error (you can show error toast/modal here)
            console.error("Login error:", error);
          }
        })}>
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
              // Open forgot password modal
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
            // Open register modal
            openModal({
              component: <RegisterModalContent onClose={closeModal} />,
              maxWidth: "440px",
            });
          }}
          className="ml-1.5 font-medium hover:text-decoration-none text-[#A2FF00] underline">
          Sign Up
        </button>
      </p>
    </>
  );
}
