"use client";

import Link from "next/link";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import LoginModalContent from "@/app/components/modal/LoginModal";

const primaryStyle = {
  background: "linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)",
  boxShadow:
    "0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px -2px 1px 0px rgba(39, 103, 0, 1), inset 0px 1px 1px 0px rgba(255, 255, 255, 0.4)",
};

/** Signed in: jump to the profile danger zone. Signed out: offer sign-in. */
export default function AccountDeletionActions() {
  const { user, loading } = useAuthContext();
  const { openModal, closeModal } = useModal();

  if (loading) return <div className="h-12" aria-hidden="true" />;

  if (user) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-[#A2FE00]/25 bg-[#A2FE00]/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-[#D1D5DB]">
          You are signed in as <strong className="text-[#F3F4F6]">{user.email ?? "your account"}</strong>.
        </p>
        <Link
          href="/profile#delete-account"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-[10px] px-5 text-sm font-medium text-[#090B09]"
          style={primaryStyle}
        >
          Go to Delete account
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm leading-6 text-[#D1D5DB]">Sign in to delete your account yourself, straight away.</p>
      <button
        type="button"
        onClick={() => openModal({ component: <LoginModalContent onClose={closeModal} />, maxWidth: "440px" })}
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-[10px] px-5 text-sm font-medium text-[#090B09]"
        style={primaryStyle}
      >
        Sign in
      </button>
    </div>
  );
}
