"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Input from "../form/Input";
import PrimaryButton from "../button/PrimaryButton";
import { useModal } from "./ModalProvider";
import SuccessModalContent from "./SuccessModal";

type ServiceType = "marketing" | "software";

interface ServiceContactModalProps {
  onClose: () => void;
  serviceType: ServiceType;
}

const marketingSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  company: z.string().min(2, "Company name is required"),
  budget: z.string().min(1, "Please select a budget range"),
  goals: z.string().min(10, "Please describe your marketing goals"),
});

const softwareSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  company: z.string().optional(),
  projectType: z.string().min(1, "Please select a project type"),
  description: z.string().min(10, "Please describe your project"),
  timeline: z.string().min(1, "Please select a timeline"),
});

type MarketingFormData = z.infer<typeof marketingSchema>;
type SoftwareFormData = z.infer<typeof softwareSchema>;

const serviceConfig = {
  marketing: {
    title: "Marketing Inquiry",
    subtitle: "Tell us about your marketing needs",
    schema: marketingSchema,
    budgetOptions: [
      { value: "", label: "Select budget range" },
      { value: "under-5k", label: "Under $5,000" },
      { value: "5k-15k", label: "$5,000 - $15,000" },
      { value: "15k-50k", label: "$15,000 - $50,000" },
      { value: "50k-plus", label: "$50,000+" },
    ],
  },
  software: {
    title: "Software Inquiry",
    subtitle: "Tell us about your project",
    schema: softwareSchema,
    projectTypes: [
      { value: "", label: "Select project type" },
      { value: "web-app", label: "Web Application" },
      { value: "mobile-app", label: "Mobile Application" },
      { value: "api", label: "API / Backend" },
      { value: "full-stack", label: "Full-Stack Solution" },
      { value: "other", label: "Other" },
    ],
    timelines: [
      { value: "", label: "Select timeline" },
      { value: "asap", label: "ASAP" },
      { value: "1-3-months", label: "1-3 months" },
      { value: "3-6-months", label: "3-6 months" },
      { value: "6-plus-months", label: "6+ months" },
      { value: "flexible", label: "Flexible" },
    ],
  },
};

export default function ServiceContactModal({ onClose, serviceType }: ServiceContactModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { openModal, closeModal } = useModal();
  const config = serviceConfig[serviceType];

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(config.schema),
  });

  const onSubmit = async (data: MarketingFormData | SoftwareFormData) => {
    setSubmitError(null);

    try {
      const messageContent = serviceType === "marketing"
        ? `Marketing Inquiry\n\nCompany: ${(data as MarketingFormData).company}\nBudget: ${(data as MarketingFormData).budget}\n\nGoals:\n${(data as MarketingFormData).goals}`
        : `Software Inquiry\n\nCompany: ${(data as SoftwareFormData).company || "N/A"}\nProject Type: ${(data as SoftwareFormData).projectType}\nTimeline: ${(data as SoftwareFormData).timeline}\n\nDescription:\n${(data as SoftwareFormData).description}`;

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          subject: serviceType,
          message: messageContent,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to send message");
      }

      onClose();
      openModal({
        component: (
          <SuccessModalContent
            onClose={closeModal}
            message="Your inquiry has been sent! We'll get back to you soon."
            buttonText="OK"
          />
        ),
        maxWidth: "fit-content",
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "An unexpected error occurred");
    }
  };

  return (
    <>
      {/* Logo and Title */}
      <div className="mb-[20px] text-center">
        <div className="flex items-center flex-col justify-center">
          <Image
            src="/images/ai_mini_logo.png"
            alt="AI Alpha Intel Logo"
            width={40}
            height={22}
            className="object-contain w-[42px] h-auto mb-[18px]"
          />
          <span className="mb-[6px] text-2xl font-bold text-center font-space-grotesk text-[#F3F4F6]">
            {config.title}
          </span>
          <p className="text-xs font-space-grotesk text-[#9CA3AF] font-normal">
            {config.subtitle}
          </p>
        </div>
      </div>

      {/* Error */}
      {submitError && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {submitError}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Name */}
        <Input
          type="text"
          id="name"
          placeholder="Your Name"
          register={register("name")}
          error={errors.name}
          className="mb-[16px]"
        />

        {/* Email */}
        <Input
          type="email"
          id="email"
          placeholder="Email"
          register={register("email")}
          error={errors.email}
          className="mb-[16px]"
        />

        {/* Company */}
        <Input
          type="text"
          id="company"
          placeholder={serviceType === "marketing" ? "Company Name" : "Company Name (Optional)"}
          register={register("company")}
          error={errors.company}
          className="mb-[16px]"
        />

        {/* Service-specific fields */}
        {serviceType === "marketing" ? (
          <>
            {/* Budget Select */}
            <div className="mb-[16px]">
              <select
                {...register("budget")}
                className="w-full px-4 py-3 rounded-lg bg-[#1a1a1a] border border-[#333] text-white text-sm focus:outline-none focus:border-[#bef264] transition-colors appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 12px center",
                  paddingRight: "40px",
                }}
              >
                {serviceConfig.marketing.budgetOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {"budget" in errors && errors.budget && (
                <p className="mt-1 text-xs text-red-400">{errors.budget.message as string}</p>
              )}
            </div>

            {/* Goals Textarea */}
            <div className="mb-[16px]">
              <textarea
                {...register("goals")}
                placeholder="Describe your marketing goals..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-[#1a1a1a] border border-[#333] text-white text-sm focus:outline-none focus:border-[#bef264] transition-colors resize-none"
              />
              {"goals" in errors && errors.goals && (
                <p className="mt-1 text-xs text-red-400">{errors.goals.message as string}</p>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Project Type Select */}
            <div className="mb-[16px]">
              <select
                {...register("projectType")}
                className="w-full px-4 py-3 rounded-lg bg-[#1a1a1a] border border-[#333] text-white text-sm focus:outline-none focus:border-[#bef264] transition-colors appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 12px center",
                  paddingRight: "40px",
                }}
              >
                {serviceConfig.software.projectTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {"projectType" in errors && errors.projectType && (
                <p className="mt-1 text-xs text-red-400">{errors.projectType.message as string}</p>
              )}
            </div>

            {/* Timeline Select */}
            <div className="mb-[16px]">
              <select
                {...register("timeline")}
                className="w-full px-4 py-3 rounded-lg bg-[#1a1a1a] border border-[#333] text-white text-sm focus:outline-none focus:border-[#bef264] transition-colors appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 12px center",
                  paddingRight: "40px",
                }}
              >
                {serviceConfig.software.timelines.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {"timeline" in errors && errors.timeline && (
                <p className="mt-1 text-xs text-red-400">{errors.timeline.message as string}</p>
              )}
            </div>

            {/* Description Textarea */}
            <div className="mb-[16px]">
              <textarea
                {...register("description")}
                placeholder="Describe your project..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-[#1a1a1a] border border-[#333] text-white text-sm focus:outline-none focus:border-[#bef264] transition-colors resize-none"
              />
              {"description" in errors && errors.description && (
                <p className="mt-1 text-xs text-red-400">{errors.description.message as string}</p>
              )}
            </div>
          </>
        )}

        {/* Submit Button */}
        <PrimaryButton type="submit" className="mt-[4px]" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send Inquiry"}
        </PrimaryButton>
      </form>
    </>
  );
}
