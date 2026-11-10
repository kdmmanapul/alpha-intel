"use client";

import { motion } from "framer-motion";
import { StyleSheet } from "@/lib/utils/styleSheet";
import { openExternalUrl } from "@/lib/auth/oauth";

interface AccessRestrictionBannerProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  showSyncHelp?: boolean;
}

export default function AccessRestrictionBanner({
  title,
  message,
  actionLabel,
  onAction,
  actionHref,
  showSyncHelp = false,
}: AccessRestrictionBannerProps) {
  return (
    <div style={styles.container}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={styles.card}
      >
        <div style={styles.iconContainer}>
          <LockIcon />
        </div>

        <h1 style={styles.title}>{title}</h1>

        <p style={styles.message}>{message}</p>

        {actionLabel && (onAction || actionHref) && (
          actionHref ? (
            <motion.button
              type="button"
              onClick={() => void openExternalUrl(actionHref)}
              style={styles.actionButton}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <DiscordIcon />
              <span>{actionLabel}</span>
            </motion.button>
          ) : (
            <motion.button
              onClick={onAction}
              style={styles.actionButton}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <DiscordIcon />
              <span>{actionLabel}</span>
            </motion.button>
          )
        )}

        {showSyncHelp && (
          <div style={styles.syncHelpText}>
            <p>
              Already have the role?{" "}
              <a href="/profile" style={styles.link}>
                Go to your Profile
              </a>{" "}
              and press <strong>Sync Roles</strong>, or re-login via Discord.
            </p>
          </div>
        )}

        <div style={styles.helpText}>
          <p>
            Need help?{" "}
            <button
              type="button"
              onClick={() => void openExternalUrl("https://discord.gg/alphaintel")}
              style={styles.link}
            >
              Join our Discord community
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#A2FE00"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      <circle cx="12" cy="16" r="1" fill="#A2FE00" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037 19.736 19.736 0 00-4.885 1.515.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.056 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.027c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.009c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.028z" />
    </svg>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    backgroundColor: "#141614",
  },
  card: {
    maxWidth: "480px",
    width: "100%",
    padding: "48px 40px",
    borderRadius: "16px",
    background:
      "linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    boxShadow:
      "0px 8px 32px rgba(0, 0, 0, 0.4), inset 0px 1px 0px rgba(255, 255, 255, 0.05)",
    textAlign: "center" as const,
  },
  iconContainer: {
    width: "80px",
    height: "80px",
    margin: "0 auto 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    background:
      "linear-gradient(135deg, rgba(162, 254, 0, 0.15) 0%, rgba(0, 139, 1, 0.1) 100%)",
    border: "1px solid rgba(162, 254, 0, 0.2)",
  },
  title: {
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    fontWeight: 700,
    fontSize: "24px",
    lineHeight: "1.3",
    color: "#F3F4F6",
    marginBottom: "16px",
  },
  message: {
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    fontWeight: 400,
    fontSize: "15px",
    lineHeight: "1.6",
    color: "#9CA3AF",
    marginBottom: "32px",
  },
  actionButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    padding: "12px 28px",
    borderRadius: "10px",
    background: "#5865F2",
    border: "none",
    color: "#FFFFFF",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    fontWeight: 600,
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0px 4px 12px rgba(88, 101, 242, 0.3)",
  },
  syncHelpText: {
    marginTop: "20px",
    padding: "12px 16px",
    borderRadius: "8px",
    backgroundColor: "rgba(162, 254, 0, 0.08)",
    border: "1px solid rgba(162, 254, 0, 0.15)",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    fontWeight: 400,
    fontSize: "13px",
    color: "#9CA3AF",
    lineHeight: 1.5,
  },
  helpText: {
    marginTop: "24px",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
    fontWeight: 400,
    fontSize: "13px",
    color: "#595959",
  },
  link: {
    color: "#A2FE00",
    textDecoration: "underline",
    transition: "color 0.2s ease",
  },
});
