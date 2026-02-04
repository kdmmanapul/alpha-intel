import { z } from "zod";

// Password validation helper - Complex password requirements
const passwordValidation = z
  .string()
  .min(1, "Password is required")
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must be less than 128 characters")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character (!@#$%^&*, etc.)");

// Login schema
export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
  password: passwordValidation,
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Register schema
export const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required").min(2, "Name must be at least 2 characters"),
    email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
    password: passwordValidation,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

// Extended register schema for comprehensive registration form
export const extendedRegisterSchema = z
  .object({
    email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
    password: passwordValidation,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    discordName: z.string().min(1, "Discord name is required").min(2, "Discord name must be at least 2 characters"),
    discordUserId: z
      .string()
      .min(1, "Discord User ID is required")
      .regex(/^\d{17,19}$/, "Please enter a valid Discord User ID (17-19 digit number)"),
    telegramName: z.string().min(1, "Telegram name is required").min(2, "Telegram name must be at least 2 characters"),
    xLink: z
      .string()
      .transform((val) => (val === "" ? undefined : val))
      .optional()
      .refine(
        (val) => !val || /^https?:\/\/(www\.)?(twitter\.com|x\.com)\/.+/.test(val),
        "Please enter a valid X (Twitter) profile URL"
      ),
    facebookLink: z
      .string()
      .transform((val) => (val === "" ? undefined : val))
      .optional()
      .refine(
        (val) => !val || /^https?:\/\/(www\.)?(facebook\.com|fb\.com|instagram\.com|tiktok\.com)\/.+/.test(val),
        "Please enter a valid social media URL"
      ),
    mexcUid: z
      .string()
      .transform((val) => (val === "" ? undefined : val))
      .optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ExtendedRegisterFormData = z.infer<typeof extendedRegisterSchema>;

// Forgot password schema
export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

// Reset password schema
export const resetPasswordSchema = z
  .object({
    password: passwordValidation,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
