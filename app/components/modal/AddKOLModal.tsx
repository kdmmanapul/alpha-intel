"use client";

import Image from "next/image";
import { KOLForm } from "../kol";
import { useModal } from "./ModalProvider";
import SuccessModalContent from "./SuccessModal";
import type { KOLFormInput } from "@/lib/validations/kol";
import type { KOL } from "@/lib/types/kol";

interface AddKOLModalProps {
  onClose: () => void;
  onSubmit: (data: KOLFormInput) => Promise<KOL>;
  initialData?: Partial<KOL>;
  isEditing?: boolean;
}

export default function AddKOLModal({
  onClose,
  onSubmit,
  initialData,
  isEditing = false,
}: AddKOLModalProps) {
  const { openModal, closeModal } = useModal();

  const handleSubmit = async (data: KOLFormInput) => {
    await onSubmit(data);
    onClose();
    openModal({
      component: (
        <SuccessModalContent
          onClose={closeModal}
          message={isEditing ? "KOL updated successfully!" : "KOL added successfully!"}
          buttonText="OK"
        />
      ),
      maxWidth: "fit-content",
    });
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
            {isEditing ? "Edit KOL" : "Add New KOL"}
          </h2>
          <p className="text-sm font-space-grotesk text-[#9CA3AF]">
            {isEditing
              ? "Update the KOL partner details below."
              : "Enter the KOL partner details to start tracking referrals."}
          </p>
        </div>
      </div>

      <KOLForm
        onSubmit={handleSubmit}
        onCancel={onClose}
        initialData={initialData}
        isEditing={isEditing}
      />
    </div>
  );
}
