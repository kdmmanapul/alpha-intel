"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { FaDiscord } from "react-icons/fa";
import Input from "@/app/components/form/Input";
import CountrySelect from "@/app/components/form/CountrySelect";
import Select from "@/app/components/form/Select";
import PrimaryButton from "@/app/components/button/PrimaryButton";
import Tooltip, { InfoIcon } from "@/app/components/ui/Tooltip";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import SuccessModalContent from "@/app/components/modal/SuccessModal";
import {
  profileUpdateSchema,
  type ProfileUpdateFormData,
} from "@/lib/validations/profile";
import {
  ACCOUNT_DELETION_CONFIRMATION,
  isAccountDeletionConfirmed,
} from "@/lib/validations/account";
import { createClient } from "@/lib/supabase/client";
import { launchOAuth } from "@/lib/auth/oauth";
import { StyleSheet } from "@/lib/utils/styleSheet";
import { requestIntroReplay } from "@/lib/intro/introState";
import { useNativeRuntime } from "@/app/components/native/NativeRuntimeProvider";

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

function SectionHeader({ children }: { children: React.ReactNode }) {
  return <h3 style={styles.sectionHeader}>{children}</h3>;
}

function RoleBadge({ role }: { role: string | null }) {
  const getRoleBadgeStyle = () => {
    switch (role) {
      case "super_admin":
        return {
          background: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
          border: "1px solid rgba(139, 92, 246, 0.5)",
          color: "#FFFFFF",
        };
      case "admin":
        return {
          background: "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)",
          border: "1px solid rgba(239, 68, 68, 0.5)",
          color: "#FFFFFF",
        };
      default:
        return {
          background: "rgba(255, 255, 255, 0.1)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          color: "#9CA3AF",
        };
    }
  };

  const getRoleLabel = () => {
    switch (role) {
      case "super_admin":
        return "Super Admin";
      case "admin":
        return "Admin";
      default:
        return "User";
    }
  };

  return (
    <span
      style={{
        ...styles.roleBadge,
        ...getRoleBadgeStyle(),
      }}
    >
      {getRoleLabel()}
    </span>
  );
}

function VerifiedBadge({ isVerified }: { isVerified: boolean }) {
  if (!isVerified) return null;

  return (
    <span
      style={{
        ...styles.roleBadge,
        background: "linear-gradient(135deg, #A2FE00 0%, #008B01 100%)",
        border: "1px solid rgba(162, 254, 0, 0.5)",
        color: "#090B09",
      }}
    >
      Verified
    </span>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, role, isAdmin, hasVerifiedDiscordRole, refreshSession } = useAuthContext();
  const [error, setError] = useState<string | null>(null);
  const [discordError, setDiscordError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLinkingDiscord, setIsLinkingDiscord] = useState(false);
  const [isSyncingRoles, setIsSyncingRoles] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const supabase = createClient();

  const isOAuthUser = user?.app_metadata?.provider === "discord";

  // Check if Discord identity is linked
  const discordIdentity = user?.identities?.find(
    (identity) => identity.provider === "discord"
  );
  const hasDiscordLinked = !!discordIdentity;

  // Get Discord info from identity (when linked via OAuth)
  const linkedDiscordName = discordIdentity?.identity_data?.full_name ||
                            discordIdentity?.identity_data?.name || "";
  const linkedDiscordId = discordIdentity?.id || "";

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileUpdateFormData>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      discordName: "",
      discordUserId: "",
      telegramAccount: "",
      xLink: "",
      facebookLink: "",
      instagramLink: "",
      contactNumber: "",
      country: "",
      whereDidYouSeeAlphaIntel: "",
    },
  });

  const countryValue = watch("country");
  const whereDidYouSeeValue = watch("whereDidYouSeeAlphaIntel");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user?.user_metadata) {
      // If Discord is linked, use identity data; otherwise use metadata
      const discordName = hasDiscordLinked
        ? linkedDiscordName
        : (user.user_metadata.discord_name || user.user_metadata.full_name || "");
      const discordUserId = hasDiscordLinked
        ? linkedDiscordId
        : (user.user_metadata.discord_user_id || "");

      reset({
        discordName,
        discordUserId,
        telegramAccount: user.user_metadata.telegram_account || "",
        xLink: user.user_metadata.x_link || "",
        facebookLink: user.user_metadata.facebook_link || "",
        instagramLink: user.user_metadata.instagram_link || "",
        contactNumber: user.user_metadata.contact_number || "",
        country: user.user_metadata.country || "",
        whereDidYouSeeAlphaIntel: user.user_metadata.where_did_you_see_alpha_intel || "",
      });
    }
  }, [user, reset, hasDiscordLinked, linkedDiscordName, linkedDiscordId]);

  const handleLinkDiscord = useCallback(async () => {
    if (!supabase) {
      setDiscordError("Authentication is not configured");
      return;
    }

    setIsLinkingDiscord(true);
    setDiscordError(null);

    // Store intended redirect so we can recover it if OAuth fails
    if (typeof window !== "undefined") {
      sessionStorage.setItem("oauth_redirect", "/profile");
    }

    try {
      await launchOAuth({ supabase, provider: "discord", next: "/profile", linkIdentity: true });
    } catch (linkError) {
      setIsLinkingDiscord(false);
      sessionStorage.removeItem("oauth_redirect");
      // Handle specific error cases
      if (linkError instanceof Error && linkError.message.includes("already linked")) {
        setDiscordError("This Discord account is already linked to another user.");
      } else {
        setDiscordError(linkError instanceof Error ? linkError.message : "Unable to connect Discord");
      }
    }
    // If successful, user will be redirected to Discord OAuth
  }, [supabase]);

  const handleSyncRoles = useCallback(async () => {
    setIsSyncingRoles(true);
    setDiscordError(null);

    try {
      const response = await fetch("/api/auth/discord-roles", {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok) {
        setDiscordError(result.error || "Failed to sync roles");
        return;
      }

      if (refreshSession) {
        await refreshSession();
      }
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3000);
    } catch {
      setDiscordError("Failed to sync roles. Please try again.");
    } finally {
      setIsSyncingRoles(false);
    }
  }, [refreshSession]);

  // Handle URL params for errors from OAuth callback
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const errorCode = urlParams.get("error_code");
    const errorDescription = urlParams.get("error_description");

    if (errorCode) {
      // Map error codes to user-friendly messages
      let friendlyMessage: string;
      switch (errorCode) {
        case "identity_already_exists":
          friendlyMessage = "This Discord account is already linked to another user. Please use a different Discord account or contact support.";
          break;
        case "manual_linking_disabled":
          friendlyMessage = "Account linking is currently disabled. Please contact support.";
          break;
        default:
          friendlyMessage = errorDescription?.replace(/\+/g, " ") || "Failed to link Discord account. Please try again.";
      }
      setDiscordError(friendlyMessage);
      setIsLinkingDiscord(false);

      // Clean up URL and sessionStorage
      window.history.replaceState({}, "", "/profile");
      sessionStorage.removeItem("oauth_redirect");
    }

    // Check for success and refresh session
    const linked = urlParams.get("discord_linked");
    if (linked === "true" && refreshSession) {
      refreshSession();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      window.history.replaceState({}, "", "/profile");
      sessionStorage.removeItem("oauth_redirect");
    }

  }, [refreshSession]);

  const onSubmit = async (data: ProfileUpdateFormData) => {
    if (!supabase) {
      setError("Authentication is not configured");
      return;
    }
    setError(null);
    setSuccess(false);

    // If Discord is linked, use identity data; otherwise use form data
    const updateData: Record<string, string | null | boolean> = {
      discord_name: hasDiscordLinked ? linkedDiscordName : (data.discordName || null),
      discord_user_id: hasDiscordLinked ? linkedDiscordId : (data.discordUserId || null),
      telegram_account: data.telegramAccount || null,
      x_link: data.xLink || null,
      facebook_link: data.facebookLink || null,
      instagram_link: data.instagramLink || null,
      contact_number: data.contactNumber || null,
      country: data.country || null,
      where_did_you_see_alpha_intel: data.whereDidYouSeeAlphaIntel || null,
      profile_completed: true,
    };

    const { error: updateError } = await supabase.auth.updateUser({
      data: updateData,
    });

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  if (authLoading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingText}>Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div style={styles.header}>
            <h1 style={styles.title}>My Profile</h1>
            <p style={styles.subtitle}>Manage your account settings and preferences</p>
          </div>

          {error && <div style={styles.errorBox}>{error}</div>}

          {success && (
            <div style={styles.successBox}>
              Profile updated successfully!
            </div>
          )}

          {syncSuccess && (
            <div style={styles.successBox}>
              Discord roles synced successfully!
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
            <div style={styles.card}>
              <SectionHeader>Account Information</SectionHeader>

              <div style={styles.readOnlyField}>
                <label style={styles.readOnlyLabel}>Email</label>
                <div style={styles.readOnlyValue}>
                  {user.email}
                  {isOAuthUser && (
                    <span style={styles.oauthBadge}>
                      <DiscordIcon />
                      Discord
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={styles.card}>
              <div style={styles.sectionHeaderRow}>
                <h3 style={{ ...styles.sectionHeader, marginBottom: 0 }}>Discord Information</h3>
                {hasDiscordLinked ? (
                  <div style={styles.discordActions}>
                    <div style={styles.connectedBadge}>
                      <DiscordIcon />
                      <span>Connected</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSyncRoles}
                      disabled={isSyncingRoles}
                      style={styles.syncButton}
                    >
                      <SyncIcon />
                      <span>{isSyncingRoles ? "Syncing..." : "Sync Roles"}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleLinkDiscord}
                    disabled={isLinkingDiscord}
                    style={styles.linkButton}
                  >
                    <DiscordIcon />
                    <span>{isLinkingDiscord ? "Connecting..." : "Connect Discord"}</span>
                  </button>
                )}
              </div>

              {discordError && (
                <div style={styles.discordErrorBox}>
                  {discordError}
                </div>
              )}

              {hasDiscordLinked && (
                <p style={styles.syncNote}>
                  Discord info is synced from your linked account and cannot be edited.
                </p>
              )}

              <div style={styles.readOnlyField}>
                <label style={styles.readOnlyLabel}>Role</label>
                <div style={styles.readOnlyValue}>
                  <RoleBadge role={role} />
                  <VerifiedBadge isVerified={hasVerifiedDiscordRole} />
                </div>
              </div>

              <div style={styles.fieldWrapper}>
                <div style={styles.labelRow}>
                  <label style={styles.label}>Discord Name</label>
                  <Tooltip
                    content="Your Discord username (without the #)."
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
                  disabled={hasDiscordLinked}
                />
              </div>

              <div style={styles.fieldWrapper}>
                <div style={styles.labelRow}>
                  <label style={styles.label}>Discord User ID</label>
                  <Tooltip
                    content="Enable Developer Mode in Discord Settings → Advanced, then right-click your profile and select 'Copy User ID'."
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
                  disabled={hasDiscordLinked}
                />
              </div>
            </div>

            <div style={styles.card}>
              <SectionHeader>Contact Information</SectionHeader>

              <div style={styles.fieldWrapper}>
                <label style={styles.label}>Telegram Account</label>
                <Input
                  type="text"
                  id="telegramAccount"
                  placeholder="@username"
                  register={register("telegramAccount")}
                  error={errors.telegramAccount}
                />
              </div>

              <div style={styles.fieldWrapper}>
                <label style={styles.label}>Contact Number (Optional)</label>
                <Input
                  type="text"
                  id="contactNumber"
                  placeholder="+1234567890"
                  register={register("contactNumber")}
                  error={errors.contactNumber}
                />
              </div>

              <div style={styles.fieldWrapper}>
                <label style={styles.label}>Country</label>
                <CountrySelect
                  register={register("country")}
                  error={errors.country}
                  placeholder="Select a country"
                  value={countryValue}
                  onChange={(value) => setValue("country", value)}
                />
              </div>
            </div>

            <div style={styles.card}>
              <SectionHeader>Social Media Links</SectionHeader>

              <div style={styles.fieldWrapper}>
                <label style={styles.label}>X Profile Link</label>
                <Input
                  type="text"
                  id="xLink"
                  placeholder="https://x.com/username"
                  register={register("xLink")}
                  error={errors.xLink}
                />
              </div>

              <div style={styles.fieldWrapper}>
                <label style={styles.label}>Facebook Profile Link</label>
                <Input
                  type="text"
                  id="facebookLink"
                  placeholder="https://facebook.com/username"
                  register={register("facebookLink")}
                  error={errors.facebookLink}
                />
              </div>

              <div style={styles.fieldWrapper}>
                <label style={styles.label}>Instagram Profile Link (Optional)</label>
                <Input
                  type="text"
                  id="instagramLink"
                  placeholder="https://instagram.com/username"
                  register={register("instagramLink")}
                  error={errors.instagramLink}
                />
              </div>
            </div>

            <div style={styles.card}>
              <SectionHeader>How Did You Hear About Us?</SectionHeader>

              <div style={styles.fieldWrapper}>
                <label style={styles.label}>Where did you see Alpha Intel?</label>
                <Select
                  options={WHERE_DID_YOU_HEAR_OPTIONS}
                  register={register("whereDidYouSeeAlphaIntel")}
                  error={errors.whereDidYouSeeAlphaIntel}
                  placeholder="Select a source or type your own"
                  value={whereDidYouSeeValue}
                  onChange={(value) => setValue("whereDidYouSeeAlphaIntel", value)}
                  allowCustom={true}
                />
              </div>
            </div>

            <div style={styles.buttonContainer}>
              <PrimaryButton type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </PrimaryButton>
            </div>
          </form>

          <AppIntroSection />
          <DeleteAccountSection isAdmin={isAdmin} />
        </motion.div>
      </div>
    </div>
  );
}

const DELETED_ITEMS = [
  "Your login, email address and profile details (Discord, Telegram, social links, phone number, country)",
  "Your trade journal, open trades and journal settings",
  "Your quest submissions, points balance, streaks and reward redemptions",
  "Your giveaway entries and raffle tickets",
  "Your linked Facebook and Instagram accounts",
];

/**
 * Replays the first-launch intro. Phones only (mobile browser and the native
 * apps), the same surfaces the intro appears on.
 */
function AppIntroSection() {
  const { ready, surface } = useNativeRuntime();
  if (!ready || surface === "desktop_web") return null;

  return (
    <section style={styles.introCard} aria-labelledby="app-intro-heading">
      <h3 id="app-intro-heading" style={{ ...styles.sectionHeader, marginBottom: "12px" }}>
        App
      </h3>
      <p style={styles.dangerTitle}>App intro</p>
      <p style={styles.dangerText}>Watch the three-screen welcome to Alpha Intel again.</p>
      <button type="button" onClick={requestIntroReplay} style={styles.introButton}>
        Show app intro again
      </button>
    </section>
  );
}

/**
 * Danger zone: permanent, self-service account deletion (Apple 5.1.1(v)).
 * Admins must be demoted first so the organisation can never lock itself out.
 */
function DeleteAccountSection({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const { signOut } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const confirmed = isAccountDeletionConfirmed(confirmText);

  // /account-deletion links here with #delete-account; the section only
  // mounts after auth loads, so scroll once it exists.
  useEffect(() => {
    if (window.location.hash === "#delete-account") {
      document.getElementById("delete-account")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleting) setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, deleting]);

  const close = () => {
    if (deleting) return;
    setOpen(false);
    setConfirmText("");
    setDeleteError(null);
  };

  const deleteAccount = async () => {
    if (!confirmed || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: ACCOUNT_DELETION_CONFIRMATION }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setDeleteError(body.error || "We couldn't delete your account. Please try again.");
        setDeleting(false);
        return;
      }
    } catch {
      setDeleteError("Network error. Check your connection and try again.");
      setDeleting(false);
      return;
    }

    try {
      await signOut();
    } catch {
      // The account no longer exists; the server already cleared the session.
    }
    setOpen(false);
    router.replace("/");
    openModal({
      component: (
        <SuccessModalContent
          onClose={closeModal}
          message="Your Alpha Intel account has been deleted. Your personal data has been removed and you have been signed out."
        />
      ),
      maxWidth: "440px",
    });
  };

  return (
    <section id="delete-account" style={styles.dangerCard} aria-labelledby="delete-account-heading">
      <h3 id="delete-account-heading" style={{ ...styles.sectionHeader, color: "#f87171", marginBottom: "12px" }}>
        Danger Zone
      </h3>
      <p style={styles.dangerTitle}>Delete account</p>
      <p style={styles.dangerText}>
        Permanently delete your Alpha Intel account and the personal data linked to it. This
        can&apos;t be undone.{" "}
        <Link href="/account-deletion" style={styles.link}>
          What gets deleted?
        </Link>
      </p>

      {isAdmin ? (
        <div style={styles.dangerNotice}>
          Administrator accounts can&apos;t be deleted from the app. Ask a super admin to remove
          your admin role first, then come back here.
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} style={styles.dangerButton}>
          Delete my account
        </button>
      )}

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm"
              onClick={close}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-account-dialog-title"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed left-1/2 top-1/2 z-[101] max-h-[90vh] w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl p-6"
              style={{ background: "rgba(32, 34, 32, 0.98)", border: "1px solid rgba(239, 68, 68, 0.3)" }}
            >
              <h2 id="delete-account-dialog-title" style={styles.dialogTitle}>
                Delete your account?
              </h2>
              <p style={styles.dialogText}>This permanently deletes:</p>
              <ul style={styles.dialogList}>
                {DELETED_ITEMS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p style={styles.dialogText}>
                Any points you hold, pending reward redemptions, and giveaway prizes you have won
                but not yet received are <strong style={{ color: "#F3F4F6" }}>forfeited</strong>.
                Point history and giveaway draw results are kept in anonymised form for auditing.
              </p>
              <label htmlFor="delete-account-confirm" style={styles.dialogLabel}>
                Type <strong style={{ color: "#f87171" }}>{ACCOUNT_DELETION_CONFIRMATION}</strong> to confirm
              </label>
              <input
                id="delete-account-confirm"
                autoFocus
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={confirmText}
                onChange={(event) => setConfirmText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void deleteAccount();
                }}
                disabled={deleting}
                style={styles.dialogInput}
              />
              {deleteError && <div style={{ ...styles.discordErrorBox, marginTop: "12px", marginBottom: 0 }}>{deleteError}</div>}
              <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                <button type="button" onClick={close} disabled={deleting} style={styles.dialogCancel}>
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void deleteAccount()}
                  disabled={!confirmed || deleting}
                  style={{
                    ...styles.dialogDelete,
                    opacity: !confirmed || deleting ? 0.45 : 1,
                    cursor: !confirmed || deleting ? "not-allowed" : "pointer",
                  }}
                >
                  {deleting ? "Deleting..." : "Delete account"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}

function DiscordIcon() {
  return <FaDiscord size={14} />;
}

function SyncIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
    </svg>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: "100vh",
    backgroundColor: "#141614",
    padding: "30px",
  },
  content: {
    maxWidth: "640px",
    margin: "0 auto",
  },
  header: {
    marginBottom: "32px",
  },
  title: {
    fontSize: "28px",
    fontWeight: 700,
    color: "#F3F4F6",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    marginBottom: "8px",
  },
  subtitle: {
    fontSize: "14px",
    color: "#9CA3AF",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  sectionHeaderRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },
  discordActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  connectedBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "6px",
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    border: "1px solid rgba(34, 197, 94, 0.3)",
    color: "#22C55E",
    fontSize: "12px",
    fontWeight: 500,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  syncButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "6px",
    backgroundColor: "rgba(162, 254, 0, 0.15)",
    border: "1px solid rgba(162, 254, 0, 0.3)",
    color: "#A2FE00",
    fontSize: "12px",
    fontWeight: 500,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  linkButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "6px",
    backgroundColor: "rgba(88, 101, 242, 0.2)",
    border: "1px solid rgba(88, 101, 242, 0.3)",
    color: "#5865F2",
    fontSize: "12px",
    fontWeight: 500,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  syncNote: {
    fontSize: "12px",
    color: "#6B7280",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    marginBottom: "16px",
    fontStyle: "italic",
  },
  discordErrorBox: {
    padding: "12px 16px",
    borderRadius: "8px",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    color: "#f87171",
    fontSize: "13px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    marginBottom: "16px",
    lineHeight: 1.5,
  },
  loadingContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#141614",
  },
  loadingText: {
    color: "#FFFFFF",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  errorBox: {
    marginBottom: "20px",
    padding: "12px 16px",
    borderRadius: "8px",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    color: "#f87171",
    fontSize: "14px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  successBox: {
    marginBottom: "20px",
    padding: "12px 16px",
    borderRadius: "8px",
    backgroundColor: "rgba(162, 254, 0, 0.1)",
    border: "1px solid rgba(162, 254, 0, 0.2)",
    color: "#A2FE00",
    fontSize: "14px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  form: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "24px",
  },
  card: {
    padding: "24px",
    borderRadius: "12px",
    background:
      "linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
  },
  sectionHeader: {
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase" as const,
    letterSpacing: "0.08em",
    color: "#9CA3AF",
    marginBottom: "20px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  readOnlyField: {
    marginBottom: "16px",
  },
  readOnlyLabel: {
    fontSize: "12px",
    color: "#6B7280",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    marginBottom: "4px",
    display: "block",
  },
  readOnlyValue: {
    fontSize: "14px",
    color: "#F3F4F6",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap" as const,
  },
  oauthBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 8px",
    borderRadius: "4px",
    backgroundColor: "rgba(88, 101, 242, 0.2)",
    border: "1px solid rgba(88, 101, 242, 0.3)",
    color: "#5865F2",
    fontSize: "11px",
    fontWeight: 500,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  roleBadge: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: 600,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  fieldWrapper: {
    marginBottom: "16px",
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
  hint: {
    fontSize: "12px",
    color: "#6B7280",
    marginTop: "8px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  link: {
    color: "#A2FE00",
    textDecoration: "underline",
  },
  buttonContainer: {
    maxWidth: "200px",
  },
  introCard: {
    marginTop: "40px",
    padding: "24px",
    borderRadius: "12px",
    background:
      "linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  introButton: {
    minHeight: "44px",
    padding: "10px 18px",
    borderRadius: "8px",
    backgroundColor: "rgba(162, 254, 0, 0.1)",
    border: "1px solid rgba(162, 254, 0, 0.35)",
    color: "#A2FE00",
    fontSize: "14px",
    fontWeight: 600,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    cursor: "pointer",
  },
  dangerCard: {
    marginTop: "40px",
    padding: "24px",
    borderRadius: "12px",
    background: "rgba(239, 68, 68, 0.04)",
    border: "1px solid rgba(239, 68, 68, 0.25)",
  },
  dangerTitle: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#F3F4F6",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    marginBottom: "6px",
  },
  dangerText: {
    fontSize: "13px",
    lineHeight: 1.6,
    color: "#9CA3AF",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    marginBottom: "16px",
  },
  dangerNotice: {
    padding: "12px 16px",
    borderRadius: "8px",
    backgroundColor: "rgba(251, 191, 36, 0.06)",
    border: "1px solid rgba(251, 191, 36, 0.25)",
    color: "#FBBF24",
    fontSize: "13px",
    lineHeight: 1.5,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  dangerButton: {
    padding: "10px 18px",
    borderRadius: "8px",
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    border: "1px solid rgba(239, 68, 68, 0.4)",
    color: "#f87171",
    fontSize: "14px",
    fontWeight: 600,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    cursor: "pointer",
  },
  dialogTitle: {
    fontSize: "20px",
    fontWeight: 700,
    color: "#F3F4F6",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    marginBottom: "12px",
  },
  dialogText: {
    fontSize: "13px",
    lineHeight: 1.6,
    color: "#9CA3AF",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    marginBottom: "10px",
  },
  dialogList: {
    listStyle: "disc",
    paddingLeft: "20px",
    marginBottom: "12px",
    fontSize: "13px",
    lineHeight: 1.6,
    color: "#D1D5DB",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  dialogLabel: {
    display: "block",
    marginTop: "6px",
    marginBottom: "8px",
    fontSize: "13px",
    color: "#D1D5DB",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
  dialogInput: {
    width: "100%",
    height: "44px",
    padding: "0 12px",
    borderRadius: "8px",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#F3F4F6",
    fontSize: "15px",
    letterSpacing: "0.08em",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    outline: "none",
  },
  dialogCancel: {
    flex: 1,
    padding: "10px 16px",
    borderRadius: "8px",
    backgroundColor: "transparent",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#D1D5DB",
    fontSize: "14px",
    fontWeight: 500,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    cursor: "pointer",
  },
  dialogDelete: {
    flex: 1,
    padding: "10px 16px",
    borderRadius: "8px",
    backgroundColor: "rgba(239, 68, 68, 0.85)",
    border: "1px solid rgba(239, 68, 68, 0.9)",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: 600,
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
});
