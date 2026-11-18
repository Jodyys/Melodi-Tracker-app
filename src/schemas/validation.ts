import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(60, "Full name cannot exceed 60 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(72, "Password is too long"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
    avatarColor: z.string().default("#A3C9A8"),
    avatarEmoji: z.string().default("🦫"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const createCoupleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Workspace name must be at least 2 characters")
    .max(80, "Workspace name cannot exceed 80 characters"),
  anniversaryDate: z.string().optional().or(z.literal("")),
});

export type CreateCoupleFormValues = z.infer<typeof createCoupleSchema>;

export const joinCoupleSchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, "Invitation code must be at least 6 characters")
    .max(24, "Invitation code is too long"),
});

export type JoinCoupleFormValues = z.infer<typeof joinCoupleSchema>;

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"], {
    required_error: "Please select transaction type",
  }),
  scope: z.enum(["shared", "personal"]).default("personal"),
  amount: z
    .number({
      required_error: "Amount is required",
      invalid_type_error: "Amount must be a valid number",
    })
    .int("Amount in IDR must be a whole number")
    .positive("Amount must be greater than Rp0")
    .max(100_000_000_000, "Amount exceeds maximum allowed limit"),
  category_id: z.string().min(1, "Please select a category"),
  paid_by: z.string().min(1, "Please select which partner paid or received this"),
  description: z
    .string()
    .trim()
    .min(1, "Please add a short description")
    .max(300, "Description cannot exceed 300 characters"),
  occurred_on: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a valid date"),
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;

export const budgetSchema = z.object({
  category_id: z.string().nullable().optional(),
  month_year: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Select a valid month (YYYY-MM)"),
  amount_limit: z
    .number({
      required_error: "Budget amount is required",
      invalid_type_error: "Budget amount must be a valid number",
    })
    .int("Budget amount in IDR must be a whole number")
    .positive("Budget limit must be greater than Rp0")
    .max(100_000_000_000, "Budget exceeds maximum allowed limit"),
});

export type BudgetFormValues = z.infer<typeof budgetSchema>;

export const savingsGoalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Goal name must be at least 2 characters")
    .max(80, "Goal name cannot exceed 80 characters"),
  target_amount: z
    .number({
      required_error: "Target amount is required",
      invalid_type_error: "Target amount must be a valid number",
    })
    .int("Target amount must be a whole IDR number")
    .positive("Target amount must be greater than Rp0")
    .max(100_000_000_000, "Target amount is too large"),
  current_amount: z
    .number()
    .int("Current amount must be a whole IDR number")
    .min(0, "Current saved amount cannot be negative")
    .default(0),
  target_date: z.string().optional().or(z.literal("")),
  icon: z.string().default("Sparkles"),
  color: z.string().default("#B9A3FF"),
  notes: z.string().max(240, "Notes cannot exceed 240 characters").optional().or(z.literal("")),
});

export type SavingsGoalFormValues = z.infer<typeof savingsGoalSchema>;

