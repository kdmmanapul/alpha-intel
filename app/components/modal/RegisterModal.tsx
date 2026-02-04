"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import LoginModalContent from "./LoginModal";
import SuccessModalContent from "./SuccessModal";
import Tooltip, { InfoIcon } from "../ui/Tooltip";
import {
  extendedRegisterSchema,
  type ExtendedRegisterFormData,
} from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";

type EmailStatus = "idle" | "checking" | "available" | "taken" | "invalid";

interface RegisterModalContentProps {
  onClose: () => void;
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-medium uppercase tracking-wider text-gray-400 mb-3 font-space-grotesk">
      {children}
    </h3>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#A2FE00] hover:text-[#8AE000] underline transition-colors"
    >
      {children}
    </a>
  );
}

function EmailStatusIndicator({ status }: { status: EmailStatus }) {
  if (status === "idle") return null;

  if (status === "checking") {
    return (
      <div className="flex items-center gap-1.5 mt-1.5 ml-1.5">
        <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-gray-400 font-space-grotesk">Checking availability...</span>
      </div>
    );
  }

  if (status === "available") {
    return (
      <div className="flex items-center gap-1.5 mt-1.5 ml-1.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <span className="text-xs text-[#A2FE00] font-space-grotesk">Email is available</span>
      </div>
    );
  }

  if (status === "taken") {
    return (
      <div className="flex items-center gap-1.5 mt-1.5 ml-1.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
        <span className="text-xs text-red-400 font-space-grotesk">Email is already registered</span>
      </div>
    );
  }

  return null;
}

function PasswordToggleButton({
  show,
  onClick,
}: {
  show: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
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
}

export default function RegisterModalContent({
  onClose,
}: RegisterModalContentProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<EmailStatus>("idle");
  const emailCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { openModal, closeModal } = useModal();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ExtendedRegisterFormData>({
    resolver: zodResolver(extendedRegisterSchema),
  });

  const emailValue = watch("email");

  useEffect(() => {
    if (emailCheckTimeoutRef.current) {
      clearTimeout(emailCheckTimeoutRef.current);
    }

    if (!emailValue || emailValue.length < 5) {
      setEmailStatus("idle");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailValue)) {
      setEmailStatus("invalid");
      return;
    }

    setEmailStatus("checking");

    emailCheckTimeoutRef.current = setTimeout(async () => {
      try {
        const response = await fetch("/api/auth/check-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: emailValue }),
        });

        const data = await response.json();
        setEmailStatus(data.available ? "available" : "taken");
      } catch {
        setEmailStatus("idle");
      }
    }, 500);

    return () => {
      if (emailCheckTimeoutRef.current) {
        clearTimeout(emailCheckTimeoutRef.current);
      }
    };
  }, [emailValue]);

  const handleBeforeClose = useCallback(() => {
    if (isDirty) {
      return window.confirm(
        "You have unsaved changes. Are you sure you want to close?"
      );
    }
    return true;
  }, [isDirty]);

  const handleDiscordLogin = async () => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      return;
    }
    setAuthError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/demo`,
        scopes: "identify email guilds.members.read",
      },
    });

    if (error) {
      setAuthError(error.message);
    }
  };

  const onSubmit = async (data: ExtendedRegisterFormData) => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      return;
    }
    setAuthError(null);

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          discord_name: data.discordName,
          discord_user_id: data.discordUserId,
          telegram_name: data.telegramName,
          x_link: data.xLink || null,
          facebook_link: data.facebookLink || null,
          mexc_uid: data.mexcUid || null,
        },
      },
    });

    if (error) {
      setAuthError(error.message);
      return;
    }

    onClose();
    openModal({
      component: (
        <SuccessModalContent
          onClose={closeModal}
          message="Your account has been created! Please check your email to confirm."
          buttonText="OK"
        />
      ),
      maxWidth: "fit-content",
    });
  };

  const handleOpenModal = useCallback(() => {
    onClose();
    openModal({
      component: <LoginModalContent onClose={closeModal} />,
      maxWidth: "440px",
    });
  }, [onClose, openModal, closeModal]);

  return (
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
          <span className="text-2xl font-bold text-center font-space-grotesk text-[#F3F4F6]">
            Create Account
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDiscordLogin}
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#5865F2] hover:bg-[#4752C4] transition-colors text-white font-medium text-sm disabled:opacity-50 mb-4"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037 19.736 19.736 0 00-4.885 1.515.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.056 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.027c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.009c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.028z" />
        </svg>
        Continue with Discord
      </button>

      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1 h-px bg-gray-700"></div>
        <span className="text-sm text-gray-400">or</span>
        <div className="flex-1 h-px bg-gray-700"></div>
      </div>

      {authError && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {authError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <SectionHeader>Login Credentials</SectionHeader>
          <p className="text-xs text-gray-400 mb-3 -mt-1">
            These will be used to sign in to your account
          </p>

          <Input
            type="email"
            id="email"
            placeholder="Email Address *"
            register={register("email")}
            error={errors.email}
            statusElement={<EmailStatusIndicator status={emailStatus} />}
            className="mb-3"
          />

          <Input
            type={showPassword ? "text" : "password"}
            id="password"
            placeholder="Password *"
            register={register("password")}
            error={errors.password}
            className="mb-3 pr-12"
            rightElement={
              <PasswordToggleButton
                show={showPassword}
                onClick={() => setShowPassword(!showPassword)}
              />
            }
          />

          <Input
            type={showPasswordConfirmation ? "text" : "password"}
            id="confirmPassword"
            placeholder="Confirm Password *"
            register={register("confirmPassword")}
            error={errors.confirmPassword}
            className="pr-12"
            rightElement={
              <PasswordToggleButton
                show={showPasswordConfirmation}
                onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
              />
            }
          />
        </div>

        <div>
          <SectionHeader>Discord Information</SectionHeader>

          <div className="mb-3">
            <div className="flex items-center gap-2 mb-1.5">
              <label className="text-sm text-gray-300 font-space-grotesk">
                Discord Name *
              </label>
              <Tooltip
                content="Your Discord username (without the #). You can find this in your Discord profile settings."
                imageSrc="/images/tooltips/discord-username.png"
                imageAlt="How to find your Discord username"
                position="right"
              >
                <InfoIcon />
              </Tooltip>
            </div>
            <Input
              type="text"
              id="discordName"
              placeholder="username"
              register={register("discordName")}
              error={errors.discordName}
              autoComplete="off"
            />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <label className="text-sm text-gray-300 font-space-grotesk">
                Discord User ID *
              </label>
              <Tooltip
                content="Enable Developer Mode in Discord Settings → Advanced, then right-click your profile and select 'Copy User ID'."
                imageSrc="/images/tooltips/discord-userid.png"
                imageAlt="How to copy your Discord User ID"
                position="right"
              >
                <InfoIcon />
              </Tooltip>
            </div>
            <Input
              type="text"
              id="discordUserId"
              placeholder="123456789012345678"
              register={register("discordUserId")}
              error={errors.discordUserId}
              autoComplete="off"
            />
          </div>
        </div>

        <div>
          <SectionHeader>Contact</SectionHeader>
          <Input
            type="text"
            id="telegramName"
            placeholder="Telegram Name *"
            register={register("telegramName")}
            error={errors.telegramName}
            autoComplete="off"
          />
        </div>

        <div>
          <SectionHeader>Social Media</SectionHeader>

          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">
              Follow us on X (Twitter):
            </p>
            <div className="flex flex-wrap gap-2 mb-3 text-xs">
              <ExternalLink href="https://x.com/AlphaIntelMedia">
                @AlphaIntelMedia
              </ExternalLink>
              <span className="text-gray-600">|</span>
              <ExternalLink href="https://x.com/ZygfridS">
                @ZygfridS
              </ExternalLink>
              <span className="text-gray-600">|</span>
              <ExternalLink href="https://x.com/PancakeSyrupNFT">
                @PancakeSyrupNFT
              </ExternalLink>
            </div>
            <Input
              type="text"
              id="xLink"
              placeholder="Your X (Twitter) Profile URL (optional)"
              register={register("xLink")}
              error={errors.xLink}
            />
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-2">Follow us on socials:</p>
            <div className="flex flex-wrap gap-2 mb-3 text-xs">
              <ExternalLink href="https://facebook.com/AlphaIntelMedia">
                Facebook
              </ExternalLink>
              <span className="text-gray-600">|</span>
              <ExternalLink href="https://www.instagram.com/alphaintelmedia/">
                Instagram
              </ExternalLink>
              <span className="text-gray-600">|</span>
              <ExternalLink href="https://www.tiktok.com/@alphaintelmedia">
                TikTok
              </ExternalLink>
            </div>
            <Input
              type="text"
              id="facebookLink"
              placeholder="Your Facebook/Instagram/TikTok URL (optional)"
              register={register("facebookLink")}
              error={errors.facebookLink}
            />
          </div>
        </div>

        <div>
          <SectionHeader>Trading</SectionHeader>

          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">
              Don&apos;t have a MEXC account?{" "}
              <ExternalLink href="https://www.mexc.co/acquisition/custom-sign-up?shareCode=mexc-3SqjB">
                Register here
              </ExternalLink>
            </p>
            <Input
              type="text"
              id="mexcUid"
              placeholder='MEXC UID or "UID - REFERRER" (optional)'
              register={register("mexcUid")}
              error={errors.mexcUid}
            />
            <p className="text-xs text-gray-500 mt-1.5">
              Format: &quot;12345678&quot; or &quot;12345678 - YourReferrer&quot;
            </p>
          </div>

        </div>

        <p className="text-sm font-space-grotesk text-[#9CA3AF] font-normal text-center max-w-[280px] mx-auto">
          By signing up, you agree to our{" "}
          <Link
            href="/terms"
            className="hover:text-decoration-none underline"
            onClick={(e) => {
              e.preventDefault();
              if (handleBeforeClose()) {
                onClose();
                window.location.href = "/terms";
              }
            }}
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="hover:text-decoration-none underline"
            onClick={(e) => {
              e.preventDefault();
              if (handleBeforeClose()) {
                onClose();
                window.location.href = "/privacy";
              }
            }}
          >
            Privacy Policy
          </Link>
          .
        </p>

        <PrimaryButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating Account..." : "Sign Up"}
        </PrimaryButton>
      </form>

      <p className="mt-[20px] text-center text-sm font-space-grotesk text-[#9CA3AF] font-normal">
        Already have an account?{" "}
        <button
          onClick={(e) => {
            e.preventDefault();
            if (handleBeforeClose()) {
              handleOpenModal();
            }
          }}
          className="ml-1.5 font-medium hover:text-decoration-none text-[#A2FF00] underline"
        >
          Log in
        </button>
      </p>
    </>
  );
}

export { type RegisterModalContentProps };
