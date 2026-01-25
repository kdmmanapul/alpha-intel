"use client";

import Image from "next/image";
import TradeForm from "../trades/TradeForm";
import { useModal } from "./ModalProvider";
import SuccessModalContent from "./SuccessModal";
import type { TradeFormInput } from "@/lib/validations/trade";
import type { Trade } from "@/lib/types/trade";

interface AddTradeModalProps {
  onClose: () => void;
  onSubmit: (data: TradeFormInput) => Promise<Trade>;
  initialData?: Partial<Trade>;
  isEditing?: boolean;
}

export default function AddTradeModal({
  onClose,
  onSubmit,
  initialData,
  isEditing = false,
}: AddTradeModalProps) {
  const { openModal, closeModal } = useModal();

  const handleSubmit = async (data: TradeFormInput) => {
    await onSubmit(data);
    onClose();
    openModal({
      component: (
        <SuccessModalContent
          onClose={closeModal}
          message={isEditing ? "Trade updated successfully!" : "Trade logged successfully!"}
          buttonText="OK"
        />
      ),
      maxWidth: "fit-content",
    });
  };

  return (
    <div className="max-h-[70vh] overflow-y-auto pr-6 -mr-5 pt-2">
      {/* Header */}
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
            {isEditing ? "Edit Trade" : "Log New Trade"}
          </h2>
          <p className="text-sm font-space-grotesk text-[#9CA3AF]">
            {isEditing
              ? "Update your trade details below."
              : "Enter your trade details to keep track of your performance."}
          </p>
        </div>
      </div>

      {/* Form */}
      <TradeForm
        onSubmit={handleSubmit}
        onCancel={onClose}
        initialData={initialData}
        isEditing={isEditing}
      />
    </div>
  );
}
