"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import SuccessModalContent from "./SuccessModal";
import { referralAssignSchema, type ReferralAssignInput } from "@/lib/validations/kol";

interface AddReferralModalProps {
  onClose: () => void;
  onSubmit: (email: string) => Promise<void>;
  kolName: string;
}

export default function AddReferralModal({
  onClose,
  onSubmit,
  kolName,
}: AddReferralModalProps) {
  const { openModal, closeModal } = useModal();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReferralAssignInput>({
    resolver: zodResolver(referralAssignSchema),
  });

  const handleFormSubmit = async (data: ReferralAssignInput) => {
    try {
      setApiError(null);
      await onSubmit(data.email);
      onClose();
      openModal({
        component: (
          <SuccessModalContent
            onClose={closeModal}
            message="User assigned as referral successfully!"
            buttonText="OK"
          />
        ),
        maxWidth: "fit-content",
      });
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Failed to assign referral");
    }
  };

  return (
    <div className="max-h-[70vh] overflow-y-auto pr-6 -mr-5 pt-2">
      <div className="mb-6 text-center">
        <div className="flex items-center flex-col justify-center">
          <Image
            src="/images/ai_mini_logo.png"
            alt="AI Alpha Intel Logo"
            width={40}
            height={22}
            className="object-contain w-[42px] h-auto mb-4"
          />
          <h2 className="mb-2 text-2xl font-bold text-center font-space-grotesk text-[#F3F4F6]">
            Add Referral
          </h2>
          <p className="text-sm font-space-grotesk text-[#9CA3AF]">
            Manually assign a user to <span className="text-lime-400">{kolName}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            User Email
          </label>
          <Input
            {...register("email")}
            type="email"
            placeholder="user@example.com"
            error={errors.email}
          />
          <p className="text-xs text-gray-500 font-space-grotesk mt-1">
            Enter the email of an existing user to assign them as a referral.
          </p>
        </div>

        {apiError && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <p className="text-sm text-red-400 font-space-grotesk">{apiError}</p>
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-lg font-medium text-sm font-space-grotesk text-gray-300 border border-white/10 hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <div className="flex-1">
            <PrimaryButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Assigning..." : "Assign Referral"}
            </PrimaryButton>
          </div>
        </div>
      </form>
    </div>
  );
}
