"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import Tooltip, { InfoIcon } from "../ui/Tooltip";
import {
  oauthProfileCompletionSchema,
  type OAuthProfileCompletionFormData,
} from "@/lib/validations/profile";
import { createClient } from "@/lib/supabase/client";
import { StyleSheet } from "@/lib/utils/styleSheet";

interface CompleteProfileModalContentProps {
  onClose: () => void;
  discordName?: string;
  discordUserId?: string;
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h3 style={styles.sectionHeader}>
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
      style={styles.externalLink}
    >
      {children}
    </a>
  );
}

export default function CompleteProfileModalContent({
  onClose,
  discordName = "",
  discordUserId = "",
}: CompleteProfileModalContentProps) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OAuthProfileCompletionFormData>({
    resolver: zodResolver(oauthProfileCompletionSchema),
    defaultValues: {
      discordName,
      discordUserId,
      telegramName: "",
      xLink: "",
      facebookLink: "",
      mexcUid: "",
    },
  });

  const onSubmit = async (data: OAuthProfileCompletionFormData) => {
    if (!supabase) {
      setError("Authentication is not configured");
      return;
    }
    setError(null);

    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        discord_name: data.discordName,
        discord_user_id: data.discordUserId,
        telegram_name: data.telegramName,
        x_link: data.xLink || null,
        facebook_link: data.facebookLink || null,
        mexc_uid: data.mexcUid || null,
        profile_completed: true,
      },
    });

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const handleSkip = async () => {
    if (supabase) {
      await supabase.auth.updateUser({
        data: {
          profile_skipped: true,
        },
      });
    }
    onClose();
  };

  if (success) {
    return (
      <div style={styles.successContainer}>
        <div style={styles.successIcon}>
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#A2FE00"
            strokeWidth="2"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h2 style={styles.successTitle}>Profile Complete!</h2>
        <p style={styles.successMessage}>Your profile has been saved.</p>
      </div>
    );
  }

  return (
    <>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <Image
            src="/images/ai_mini_logo.png"
            alt="AI Alpha Intel Logo"
            width={40}
            height={22}
            style={styles.logo}
          />
          <span style={styles.title}>Complete Your Profile</span>
          <p style={styles.subtitle}>
            Welcome! Please provide a few more details to complete your profile.
          </p>
        </div>
      </div>

      {error && (
        <div style={styles.errorBox}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        <div>
          <SectionHeader>Discord Information</SectionHeader>

          <div style={styles.fieldWrapper}>
            <div style={styles.labelRow}>
              <label style={styles.label}>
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
            />
          </div>

          <div style={styles.fieldWrapper}>
            <div style={styles.labelRow}>
              <label style={styles.label}>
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
          />
        </div>

        <div>
          <SectionHeader>Social Media</SectionHeader>

          <div style={styles.fieldWrapper}>
            <p style={styles.helpText}>
              Follow us on X (Twitter):
            </p>
            <div style={styles.linksRow}>
              <ExternalLink href="https://x.com/AlphaIntelMedia">
                @AlphaIntelMedia
              </ExternalLink>
              <span style={styles.separator}>|</span>
              <ExternalLink href="https://x.com/ZygfridS">
                @ZygfridS
              </ExternalLink>
              <span style={styles.separator}>|</span>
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

          <div style={styles.fieldWrapper}>
            <p style={styles.helpText}>Follow us on socials:</p>
            <div style={styles.linksRow}>
              <ExternalLink href="https://facebook.com/AlphaIntelMedia">
                Facebook
              </ExternalLink>
              <span style={styles.separator}>|</span>
              <ExternalLink href="https://www.instagram.com/alphaintelmedia/">
                Instagram
              </ExternalLink>
              <span style={styles.separator}>|</span>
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

          <div style={styles.fieldWrapper}>
            <p style={styles.helpText}>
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
            <p style={styles.uidHint}>
              Format: &quot;12345678&quot; or &quot;12345678 - YourReferrer&quot;
            </p>
          </div>
        </div>

        <PrimaryButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Profile"}
        </PrimaryButton>

        <button
          type="button"
          onClick={handleSkip}
          style={styles.skipButton}
        >
          Skip for now
        </button>
        <p style={styles.skipNote}>
          You can complete your profile later from the Profile page
        </p>
      </form>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: "20px",
    textAlign: "center" as const,
  },
  headerContent: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    objectFit: "contain" as const,
    width: "42px",
    height: "auto",
    marginBottom: "18px",
  },
  title: {
    fontSize: "24px",
    fontWeight: 700,
    textAlign: "center" as const,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    color: "#F3F4F6",
  },
  subtitle: {
    fontSize: "14px",
    color: "#9CA3AF",
    textAlign: "center" as const,
    marginTop: "8px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  errorBox: {
    marginBottom: "16px",
    padding: "12px",
    borderRadius: "8px",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    color: "#f87171",
    fontSize: "14px",
  },
  form: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "20px",
  },
  sectionHeader: {
    fontSize: "12px",
    fontWeight: 500,
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
    color: "#9CA3AF",
    marginBottom: "12px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  fieldWrapper: {
    marginBottom: "12px",
  },
  labelRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "6px",
  },
  label: {
    fontSize: "14px",
    color: "#D1D5DB",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  helpText: {
    fontSize: "12px",
    color: "#9CA3AF",
    marginBottom: "8px",
  },
  linksRow: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "8px",
    marginBottom: "12px",
    fontSize: "12px",
  },
  separator: {
    color: "#4B5563",
  },
  externalLink: {
    color: "#A2FE00",
    textDecoration: "underline",
    transition: "color 0.2s ease",
  },
  uidHint: {
    fontSize: "12px",
    color: "#6B7280",
    marginTop: "6px",
  },
  skipButton: {
    width: "100%",
    padding: "10px 20px",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    background: "transparent",
    color: "#9CA3AF",
    fontSize: "14px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  skipNote: {
    fontSize: "12px",
    color: "#6B7280",
    textAlign: "center" as const,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  successContainer: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
    textAlign: "center" as const,
  },
  successIcon: {
    width: "80px",
    height: "80px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    background: "linear-gradient(135deg, rgba(162, 254, 0, 0.15) 0%, rgba(0, 139, 1, 0.1) 100%)",
    marginBottom: "20px",
  },
  successTitle: {
    fontSize: "24px",
    fontWeight: 700,
    color: "#F3F4F6",
    marginBottom: "8px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  successMessage: {
    fontSize: "14px",
    color: "#9CA3AF",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
});

export { type CompleteProfileModalContentProps };
