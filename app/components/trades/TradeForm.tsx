"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { tradeSchema, type TradeFormInput } from "@/lib/validations/trade";
import { COMMON_TOKENS, LEVERAGE_OPTIONS, type Trade, type TradeType } from "@/lib/types/trade";

interface TradeFormProps {
  onSubmit: (data: TradeFormInput) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<Trade>;
  isEditing?: boolean;
}

export default function TradeForm({
  onSubmit,
  onCancel,
  initialData,
  isEditing = false,
}: TradeFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TradeFormInput>({
    resolver: zodResolver(tradeSchema),
    defaultValues: {
      reasonForEntry: initialData?.reasonForEntry ?? "",
      token: initialData?.token ?? "",
      timeOfTrade: initialData?.timeOfTrade
        ? new Date(initialData.timeOfTrade).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16),
      amountCostMargin: initialData?.amountCostMargin ?? undefined,
      typeOfTrade: initialData?.typeOfTrade ?? "Long",
      entryPrice: initialData?.entryPrice ?? undefined,
      exitPrice: initialData?.exitPrice ?? undefined,
      leverage: initialData?.leverage ?? 1,
      startMoney: initialData?.startMoney ?? undefined,
      caller: initialData?.caller ?? "",
    },
  });

  const handleFormSubmit = async (data: TradeFormInput) => {
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Trade Type Toggle */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
          Trade Type
        </label>
        <Controller
          name="typeOfTrade"
          control={control}
          render={({ field }) => (
            <div className="flex gap-2">
              {(["Long", "Short"] as TradeType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => field.onChange(type)}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm font-space-grotesk transition-all ${
                    field.value === type
                      ? type === "Long"
                        ? "bg-lime-500/20 text-lime-400 border border-lime-500/40"
                        : "bg-red-500/20 text-red-400 border border-red-500/40"
                      : "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}
        />
      </div>

      {/* Token & Time Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            Token
          </label>
          <Input
            {...register("token")}
            placeholder="e.g. BTC"
            error={errors.token}
            list="token-suggestions"
          />
          <datalist id="token-suggestions">
            {COMMON_TOKENS.map((token) => (
              <option key={token} value={token} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            Time of Trade
          </label>
          <Input
            type="datetime-local"
            {...register("timeOfTrade")}
            error={errors.timeOfTrade}
          />
        </div>
      </div>

      {/* Entry & Exit Price Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            Entry Price
          </label>
          <Input
            type="number"
            step="any"
            {...register("entryPrice", { valueAsNumber: true })}
            placeholder="0.00"
            error={errors.entryPrice}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            Exit Price <span className="text-gray-600">(opt)</span>
          </label>
          <Input
            type="number"
            step="any"
            {...register("exitPrice", { valueAsNumber: true })}
            placeholder="Open"
            error={errors.exitPrice}
          />
        </div>
      </div>

      {/* Margin & Leverage Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            Margin
          </label>
          <Input
            type="number"
            step="any"
            {...register("amountCostMargin", { valueAsNumber: true })}
            placeholder="0.00"
            error={errors.amountCostMargin}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            Leverage
          </label>
          <Controller
            name="leverage"
            control={control}
            render={({ field }) => (
              <select
                value={field.value}
                onChange={(e) => field.onChange(Number(e.target.value))}
                className="w-full px-4 py-3 pr-10 rounded-lg text-sm text-white font-space-grotesk focus:outline-none appearance-none cursor-pointer"
                style={{
                  background: "rgba(255, 255, 255, 0.11)",
                  backdropFilter: "blur(23px)",
                  WebkitBackdropFilter: "blur(23px)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  colorScheme: "dark",
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 16px center",
                }}
              >
                {LEVERAGE_OPTIONS.map((lev) => (
                  <option key={lev} value={lev} className="bg-[#1a1a1a]">
                    {lev}x
                  </option>
                ))}
              </select>
            )}
          />
          {errors.leverage && (
            <p className="ml-1.5 mt-1 text-xs text-red-400 font-space-grotesk">
              {errors.leverage.message}
            </p>
          )}
        </div>
      </div>

      {/* Starting Balance & Caller Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            Starting Balance
          </label>
          <Input
            type="number"
            step="any"
            {...register("startMoney", { valueAsNumber: true })}
            placeholder="0.00"
            error={errors.startMoney}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
            Caller <span className="text-gray-600">(opt)</span>
          </label>
          <Input
            {...register("caller")}
            placeholder="e.g. @trader"
            error={errors.caller}
          />
        </div>
      </div>

      {/* Reason for Entry */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
          Reason for Entry
        </label>
        <textarea
          {...register("reasonForEntry")}
          placeholder="Why did you enter this trade?"
          rows={2}
          className="w-full px-4 py-2.5 rounded-lg text-sm text-white font-space-grotesk placeholder:text-[#9CA3AF] focus:outline-none resize-none"
          style={{
            background: "rgba(255, 255, 255, 0.11)",
            backdropFilter: "blur(23px)",
            WebkitBackdropFilter: "blur(23px)",
            border: errors.reasonForEntry
              ? "1px solid rgba(239, 68, 68, 0.6)"
              : "1px solid rgba(255, 255, 255, 0.08)",
          }}
        />
        {errors.reasonForEntry && (
          <p className="ml-1.5 mt-1 text-xs text-red-400 font-space-grotesk">
            {errors.reasonForEntry.message}
          </p>
        )}
      </div>

      {/* Action Buttons */}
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
            {isSubmitting ? "Saving..." : isEditing ? "Update Trade" : "Log Trade"}
          </PrimaryButton>
        </div>
      </div>
    </form>
  );
}
