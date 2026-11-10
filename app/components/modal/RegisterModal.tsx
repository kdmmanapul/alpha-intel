"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FaDiscord } from "react-icons/fa";
import Input from "../form/Input";
import CountrySelect from "../form/CountrySelect";
import Select from "../form/Select";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import LoginModalContent from "./LoginModal";
import EmailConfirmationPendingModal from "./EmailConfirmationPendingModal";
import Tooltip, { InfoIcon } from "../ui/Tooltip";
import {
  extendedRegisterSchema,
  type ExtendedRegisterFormData,
} from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";
import { launchOAuth } from "@/lib/auth/oauth";
import { isAppleSignInEnabled, OAUTH_PROVIDER_LABEL, type OAuthProviderId } from "@/lib/auth/providers";
import AppleSignInButton from "../button/AppleSignInButton";
import { getEmailAuthRedirect, getSignUpError, startEmailResendCooldown } from "@/lib/auth/email";

const WHERE_DID_YOU_HEAR_OPTIONS = [
  { value: "X", label: "X" },
  { value: "Discord", label: "Discord" },
  { value: "Telegram", label: "Telegram" },
  { value: "Facebook", label: "Facebook" },
  { value: "Instagram", label: "Instagram" },
  { value: "TikTok", label: "TikTok" },
  { value: "YouTube", label: "YouTube" },
  { value: "Google Search", label: "Google Search" },
  { value: "Friend/Referral", label: "Friend/Referral" },
  { value: "Reddit", label: "Reddit" },
  { value: "Crypto News Site", label: "Crypto News Site" },
  { value: "Other", label: "Other" },
];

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
  const { openModal, closeModal } = useModal();
  const pathname = usePathname();
  const supabase = createClient();
  const appleEnabled = isAppleSignInEnabled();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ExtendedRegisterFormData>({
    resolver: zodResolver(extendedRegisterSchema),
  });

  const emailValue = watch("email");
  const countryValue = watch("country");
  const whereDidYouSeeValue = watch("whereDidYouSeeAlphaIntel");

  useEffect(() => {
    if (!emailValue || emailValue.length < 5) {
      setEmailStatus("idle");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailValue)) {
      setEmailStatus("invalid");
      return;
    }

    setEmailStatus("available");
  }, [emailValue]);

  const handleBeforeClose = useCallback(() => {
    if (isDirty) {
      return window.confirm(
        "You have unsaved changes. Are you sure you want to close?"
      );
    }
    return true;
  }, [isDirty]);

  const handleOAuthLogin = async (provider: OAuthProviderId) => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      return;
    }
    setAuthError(null);
    try {
      await launchOAuth({ supabase, provider, next: pathname });
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : `Unable to start ${OAUTH_PROVIDER_LABEL[provider]} login`,
      );
    }
  };

  const onSubmit = async (data: ExtendedRegisterFormData) => {
    if (!supabase) {
      setAuthError("Authentication is not configured");
      return;
    }
    setAuthError(null);

    const normalizedEmail = data.email.trim().toLowerCase();
    const { data: signUpData, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: data.password,
      options: {
        emailRedirectTo: getEmailAuthRedirect({ flow: "signup", next: pathname }),
        data: {
          discord_name: data.discordName,
          discord_user_id: data.discordUserId,
          telegram_account: data.telegramAccount,
          x_link: data.xLink,
          facebook_link: data.facebookLink,
          instagram_link: data.instagramLink || null,
          contact_number: data.contactNumber || null,
          country: data.country,
          where_did_you_see_alpha_intel: data.whereDidYouSeeAlphaIntel,
        },
      },
    });

    if (error) {
      setAuthError(getSignUpError(error));
      return;
    }

    if (signUpData.session) {
      onClose();
      return;
    }

    startEmailResendCooldown();
    onClose();
    openModal({
      component: (
        <EmailConfirmationPendingModal
          email={normalizedEmail}
          next={pathname}
          onClose={closeModal}
        />
      ),
      maxWidth: "440px",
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
        onClick={() => handleOAuthLogin("discord")}
        disabled={isSubmitting}
        className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#5865F2] hover:bg-[#4752C4] transition-colors text-white font-medium text-sm disabled:opacity-50 ${appleEnabled ? "mb-3" : "mb-4"}`}
      >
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
          <SectionHeader>Contact Information</SectionHeader>

          <Input
            type="text"
            id="telegramAccount"
            placeholder="Telegram Account *"
            register={register("telegramAccount")}
            error={errors.telegramAccount}
            autoComplete="off"
            className="mb-3"
          />

          <Input
            type="text"
            id="contactNumber"
            placeholder="Contact Number (optional)"
            register={register("contactNumber")}
            error={errors.contactNumber}
            autoComplete="tel"
            className="mb-3"
          />

          <CountrySelect
            register={register("country")}
            error={errors.country}
            placeholder="Country *"
            value={countryValue}
            onChange={(value) => setValue("country", value)}
          />
        </div>

        <div>
          <SectionHeader>Social Media Links</SectionHeader>

          <div className="mb-4 p-3 rounded-lg bg-[#1a1c1a] border border-gray-700/50">
            <p className="text-xs font-medium text-gray-300 mb-2 font-space-grotesk">
              Make sure to follow our social media accounts for future giveaways: <span className="text-red-400">*</span>
            </p>
            <div className="flex flex-col gap-1">
              <a href="https://x.com/AlphaIntelMedia" target="_blank" rel="noopener noreferrer" className="text-xs text-[#A2FE00] hover:underline font-space-grotesk">
                X (Twitter): @AlphaIntelMedia
              </a>
              <a href="https://www.facebook.com/AlphaIntelMedia" target="_blank" rel="noopener noreferrer" className="text-xs text-[#A2FE00] hover:underline font-space-grotesk">
                Facebook: AlphaIntelMedia
              </a>
              <a href="https://www.instagram.com/alphaintelmedia/" target="_blank" rel="noopener noreferrer" className="text-xs text-[#A2FE00] hover:underline font-space-grotesk">
                Instagram: @alphaintelmedia
              </a>
              <a href="https://www.tiktok.com/@alphaintelmedia" target="_blank" rel="noopener noreferrer" className="text-xs text-[#A2FE00] hover:underline font-space-grotesk">
                TikTok: @alphaintelmedia
              </a>
            </div>
          </div>

          <Input
            type="text"
            id="xLink"
            placeholder="Your X URL *"
            register={register("xLink")}
            error={errors.xLink}
            className="mb-3"
          />

          <Input
            type="text"
            id="facebookLink"
            placeholder="Your Facebook URL *"
            register={register("facebookLink")}
            error={errors.facebookLink}
            className="mb-3"
          />

          <Input
            type="text"
            id="instagramLink"
            placeholder="Your Instagram URL (optional)"
            register={register("instagramLink")}
            error={errors.instagramLink}
          />
        </div>

        <div>
          <SectionHeader>How Did You Hear About Us?</SectionHeader>
          <Select
            options={WHERE_DID_YOU_HEAR_OPTIONS}
            register={register("whereDidYouSeeAlphaIntel")}
            error={errors.whereDidYouSeeAlphaIntel}
            placeholder="Where did you see Alpha Intel? *"
            value={whereDidYouSeeValue}
            onChange={(value) => setValue("whereDidYouSeeAlphaIntel", value)}
            allowCustom={true}
          />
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
