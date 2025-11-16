"use client";

import Image from "next/image";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";

interface SuccessModalContentProps {
  onClose: () => void;
  message: string;
  buttonText?: string;
  onButtonClick?: () => void | Promise<void>;
}

export default function SuccessModalContent({
  onClose,
  message,
  buttonText = "OK",
  onButtonClick,
}: SuccessModalContentProps) {
  const handleButtonClick = async () => {
    // Execute the passed function first if provided
    if (onButtonClick) {
      await onButtonClick();
    }
    // Always close the modal after the function finishes processing
    onClose();
  };

  return (
    <>
      {/* Success Icon and Message */}
      <div className="mb-[20px] pt-[20px] text-center">
        <div className="flex items-center flex-col justify-center ">
          {/* Double Check Icon */}
          <Image
            src="/images/double_check_icon.png"
            alt="Success Icon"
            width={66}
            height={66}
            className="object-contain w-[66px] h-auto mb-[18px]"
          />
          {/* Message Text */}
          <p className="text-sm font-space-grotesk text-white font-normal text-center">
            {message}
          </p>
        </div>
      </div>

      {/* OK Button */}
      <PrimaryButton type="button" onClick={handleButtonClick}>
        {buttonText}
      </PrimaryButton>
    </>
  );
}

