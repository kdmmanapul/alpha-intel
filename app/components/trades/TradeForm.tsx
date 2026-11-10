"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { tradeSchema, type TradeFormInput } from "@/lib/validations/trade";
import {
  COMMON_TOKENS,
  LEVERAGE_MIN,
  LEVERAGE_MAX,
  type Trade,
  type TradeType,
} from "@/lib/types/trade";
import { useTradeTimezone } from "@/lib/hooks/useTradeTimezone";
import {
  TIMEZONE_OPTIONS,
  fromDatetimeLocalValue,
  toDatetimeLocalValue,
} from "@/lib/utils/timezone";

interface TradeFormProps {
  onSubmit: (data: TradeFormInput) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<Trade>;
  isEditing?: boolean;
}

const normalizeLeverage = (value?: number): number => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return LEVERAGE_MIN;
  }

  return Math.max(LEVERAGE_MIN, Math.round(value));
};

export default function TradeForm({
  onSubmit,
  onCancel,
  initialData,
  isEditing = false,
}: TradeFormProps) {
  const { timezone, setTimezone } = useTradeTimezone();

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TradeFormInput>({
    resolver: zodResolver(tradeSchema),
    defaultValues: {
      reasonForEntry: initialData?.reasonForEntry ?? "",
      token: initialData?.token ?? "",
      timeOfTrade: toDatetimeLocalValue(
        initialData?.timeOfTrade ? new Date(initialData.timeOfTrade) : new Date(),
        timezone,
      ),
      amountCostMargin: initialData?.amountCostMargin ?? undefined,
      typeOfTrade: initialData?.typeOfTrade ?? "Long",
      entryPrice: initialData?.entryPrice ?? undefined,
      exitPrice: initialData?.exitPrice ?? undefined,
      leverage: normalizeLeverage(initialData?.leverage),
      caller: initialData?.caller ?? "",
    },
  });

  const handleTimezoneChange = (nextTimezone: string) => {
    // Keep the same instant while re-rendering the wall time in the new zone
    const current = getValues("timeOfTrade");
    if (current) {
      const iso = fromDatetimeLocalValue(current, timezone);
      if (iso) setValue("timeOfTrade", toDatetimeLocalValue(iso, nextTimezone));
    }
    setTimezone(nextTimezone);
  };

  const handleFormSubmit = async (data: TradeFormInput) => {
    await onSubmit({
      ...data,
      timeOfTrade: fromDatetimeLocalValue(data.timeOfTrade, timezone) || data.timeOfTrade,
    });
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

      {/* Timezone */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
          Timezone
        </label>
        <select
          value={timezone}
          onChange={(e) => handleTimezoneChange(e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none"
          style={{
            background: "rgba(255, 255, 255, 0.11)",
            backdropFilter: "blur(23px)",
            WebkitBackdropFilter: "blur(23px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          {TIMEZONE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value} className="bg-[#141614]">
              {option.label}
            </option>
          ))}
        </select>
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
            Exit Price <span className="text-gray-600">(blank = open)</span>
          </label>
          <Input
            type="number"
            step="any"
            {...register("exitPrice", {
              setValueAs: (value) => {
                if (value === "" || value === null || value === undefined) return null;
                const parsed = Number(value);
                return Number.isNaN(parsed) ? null : parsed;
              },
            })}
            placeholder="Leave empty if still open"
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
          <Input
            type="number"
            step={1}
            min={LEVERAGE_MIN}
            max={LEVERAGE_MAX}
            {...register("leverage", { valueAsNumber: true })}
            placeholder="e.g. 20"
            error={errors.leverage}
            rightElement={<span className="text-xs text-gray-400 font-space-grotesk">x</span>}
          />
        </div>
      </div>

      {/* Caller */}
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

      {/* Notes */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-400 font-space-grotesk">
          Notes <span className="text-gray-600">(opt)</span>
        </label>
        <textarea
          {...register("reasonForEntry")}
          placeholder="Any notes about this trade..."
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
