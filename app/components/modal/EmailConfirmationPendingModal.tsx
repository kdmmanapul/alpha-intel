"use client";

import { useEffect, useState } from "react";
import { FiCheckCircle, FiMail, FiRefreshCw } from "react-icons/fi";
import PrimaryButton from "../button/PrimaryButton";
import { createClient } from "@/lib/supabase/client";
import {
  getEmailAuthRedirect,
  getEmailDeliveryError,
  getEmailResendCooldownSeconds,
  startEmailResendCooldown,
} from "@/lib/auth/email";

interface EmailConfirmationPendingModalProps {
  email: string;
  next?: string;
  onClose: () => void;
}

export default function EmailConfirmationPendingModal({
  email,
  next = "/",
  onClose,
}: EmailConfirmationPendingModalProps) {
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const update = () => setCooldown(getEmailResendCooldownSeconds());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleResend = async () => {
    if (!supabase || sending || cooldown > 0) return;
    setSending(true);
    setMessage(null);
    setError(null);

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: getEmailAuthRedirect({ flow: "signup", next }),
        },
      });

      if (resendError) {
        setError(getEmailDeliveryError(resendError));
      } else {
        startEmailResendCooldown();
        setCooldown(getEmailResendCooldownSeconds());
        setMessage("If this account is awaiting verification, a new confirmation link has been sent.");
      }
    } catch {
      setError("We could not contact the email service. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pt-3 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#A2FE00]/20 bg-[#A2FE00]/10 text-[#A2FE00]">
        <FiMail size={30} />
      </div>
      <h2 className="text-xl font-semibold text-white">Verify your email</h2>
      <p className="mt-3 text-sm leading-6 text-[#9CA3AF]">
        We sent a confirmation link to
        <span className="mt-1 block break-all font-medium text-white">{email}</span>
      </p>

      <div className="my-5 rounded-md border border-white/10 bg-white/[0.04] p-4 text-left text-sm text-[#D1D5DB]">
        <p className="flex items-start gap-2"><FiCheckCircle className="mt-0.5 shrink-0 text-[#A2FE00]" />Open the newest Alpha Intel email.</p>
        <p className="mt-2 flex items-start gap-2"><FiCheckCircle className="mt-0.5 shrink-0 text-[#A2FE00]" />Check Spam or Promotions if it is not in your inbox.</p>
        <p className="mt-2 flex items-start gap-2"><FiCheckCircle className="mt-0.5 shrink-0 text-[#A2FE00]" />The link will return you to Alpha Intel automatically.</p>
      </div>

      {message && <p className="mb-4 text-sm leading-5 text-[#A2FE00]" role="status">{message}</p>}
      {error && <p className="mb-4 text-sm leading-5 text-red-400" role="alert">{error}</p>}

      <PrimaryButton type="button" onClick={() => void handleResend()} disabled={sending || cooldown > 0}>
        <span className="inline-flex items-center gap-2">
          <FiRefreshCw className={sending ? "animate-spin" : ""} />
          {sending ? "Sending..." : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend verification email"}
        </span>
      </PrimaryButton>
      <button type="button" onClick={onClose} className="mt-4 text-sm text-[#9CA3AF] hover:text-white">
        Close
      </button>
    </div>
  );
}
