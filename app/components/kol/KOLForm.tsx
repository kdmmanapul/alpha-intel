"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { kolSchema, type KOLFormInput } from "@/lib/validations/kol";
import type { KOL } from "@/lib/types/kol";

interface KOLFormProps {
  onSubmit: (data: KOLFormInput) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<KOL>;
  isEditing?: boolean;
}

function generateReferralCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export default function KOLForm({
  onSubmit,
  onCancel,
  initialData,
  isEditing = false,
}: KOLFormProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<KOLFormInput>({
    resolver: zodResolver(kolSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      mexcReferralLink: initialData?.mexcReferralLink ?? "",
      referralCode: initialData?.referralCode ?? "",
      status: initialData?.status ?? "active",
    },
  });

  const handleFormSubmit = async (data: KOLFormInput) => {
    await onSubmit(data);
  };

  const handleGenerateCode = () => {
    setValue("referralCode", generateReferralCode());
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
          Name
        </label>
        <Input
          {...register("name")}
          placeholder="KOL name"
          error={errors.name}
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
          MEXC Referral Link <span className="text-gray-600">(optional)</span>
        </label>
        <Input
          {...register("mexcReferralLink")}
          placeholder="https://www.mexc.com/register?inviteCode=..."
          error={errors.mexcReferralLink}
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
          Referral Code
        </label>
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              {...register("referralCode")}
              placeholder="e.g. ALPHA123"
              error={errors.referralCode}
            />
          </div>
          <button
            type="button"
            onClick={handleGenerateCode}
            className="px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            Generate
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
          Status
        </label>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <div className="flex gap-2">
              {(["active", "inactive"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => field.onChange(status)}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm font-space-grotesk capitalize transition-all ${
                    field.value === status
                      ? status === "active"
                        ? "bg-lime-500/20 text-lime-400 border border-lime-500/40"
                        : "bg-orange-500/20 text-orange-400 border border-orange-500/40"
                      : "bg-white/5 text-gray-500 border border-white/10 hover:bg-white/10"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        />
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 px-4 rounded-lg font-medium text-sm font-space-grotesk text-gray-300 border border-white/10 hover:bg-white/5 transition-colors"
        >
          Cancel
        </button>
        <div className="flex-1">
          <PrimaryButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : isEditing ? "Update KOL" : "Add KOL"}
          </PrimaryButton>
        </div>
      </div>
    </form>
  );
}
