import { z } from 'zod';
import { SUPPORTED_PLATFORMS, DEFAULT_PLATFORM } from './lib/constants';

const MAX_TEXT_LENGTH = 1000;
const MAX_LONG_TEXT_LENGTH = 3000;
const PASSWORD_MIN_LENGTH = 8;

export const LoginSchema = z.object({
  email: z.string().trim().email().regex(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, "Please enter a valid email address"),
  password: z.string().min(PASSWORD_MIN_LENGTH, "Password must be at least 8 characters")
});

export const SignupSchema = z.object({
  name: z.string().trim().min(2, "Name Required").max(100),
  email: z.string().trim().email("Invalid Email"),
  password: z.string().min(PASSWORD_MIN_LENGTH, "Password must be at least 8 characters"),
});

export const VerifyEmailSchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().length(6, "Code must be exactly 6 digits"),
});

export const BusinessIdentitySchema = z.object({
  businessName: z.string({ required_error: "Business Name is required" }).trim().min(1, "Business Name is required").max(100),
  industry: z.string({ required_error: "Industry is required" }).trim().min(1, "Industry is required").max(100),
  supportEmail: z.string().trim().email("Invalid email address").optional().or(z.literal('')),
  supportPhone: z.string().trim().max(20, "Phone number too long").optional().or(z.literal('')),
  redirectUrl: z.string().trim().url("Must be a valid URL (https://...)").optional().or(z.literal('')),
});


// 1. TELEGRAM SCHEMA
const TelegramIntegration = z.object({
  enabled: z.boolean().default(false),
  botToken: z.string().trim().optional().or(z.literal('')),
  botUsername: z.string().optional(),
  lastVerified: z.string().optional(),
});

// 2. WHATSAPP SCHEMA (Meta API)
const WhatsAppIntegration = z.object({
  enabled: z.boolean().default(false),
  phoneNumberId: z.string().trim().optional(),
  accessToken: z.string().trim().optional(),
  businessAccountId: z.string().trim().optional(),
}).refine(data => !data.enabled || (data.phoneNumberId && data.accessToken), {
  message: "Phone ID and Access Token are required for WhatsApp",
  path: ["accessToken"]
});

// 3. INSTAGRAM SCHEMA
const InstagramIntegration = z.object({
  enabled: z.boolean().default(false),
  pageId: z.string().trim().optional(),
  accessToken: z.string().trim().optional(),
}).refine(data => !data.enabled || (data.accessToken), {
  message: "Instagram Access Token is required when enabled",
  path: ["accessToken"]
});

// 4. SMS SCHEMA (Twilio)
const SmsIntegration = z.object({
  enabled: z.boolean().default(false),
  accountSid: z.string().trim().optional(),
  authToken: z.string().trim().optional(),
  phoneNumber: z.string().trim().optional(),
}).refine(data => !data.enabled || (data.accountSid && data.authToken && data.phoneNumber), {
  message: "Twilio credentials are required for SMS",
  path: ["accountSid"]
});

// 5. EMAIL SCHEMA (SMTP)
const EmailIntegration = z.object({
  enabled: z.boolean().default(false),
  provider: z.enum(['smtp', 'resend', 'sendgrid']).default('smtp'),
  host: z.string().trim().optional(),
  port: z.coerce.number().default(587),
  user: z.string().trim().optional(),
  pass: z.string().trim().optional(),
}).refine(data => !data.enabled || (data.host && data.user && data.pass), {
  message: "SMTP settings are required for Email outreach",
  path: ["host"]
});

// --- THE MASTER INTEGRATIONS OBJECT ---
export const IntegrationsSchema = z.object({
  telegram: TelegramIntegration.default({ enabled: false }),
  whatsapp: WhatsAppIntegration.default({ enabled: false }),
  instagram: InstagramIntegration.default({ enabled: false }),
  sms: SmsIntegration.default({ enabled: false }),
  email: EmailIntegration.default({ enabled: false }),
});


// --- AGENT CONFIG ---
const AgentConfigSchema = z.object({
  botName: z.string().trim().min(1, "Bot Name required"),
  language: z.string().trim().default('English (US)'),
  tone: z.enum(['Professional', 'Casual', 'Sales Aggressive', 'Witty & Sharp', 'Empathetic']),
  creativity: z.coerce.number().min(1).max(5),
  typingDelay: z.coerce.number().min(0).max(10),
  defaultGreeting: z.string().trim().min(10, "Greetings too short, min 10 char"),
  handoffTrigger: z.string().trim().optional().or(z.literal('')),
  fallbackMessage: z.string().trim().min(5, "Fallback too short, min 5 char"),
});

// --- ADMIN PROFILE ---
const ProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(1, "Name required"),
  jobTitle: z.string().trim().optional().or(z.literal('')),
  phone: z.string().trim().optional().or(z.literal('')),
  companyName: z.string().trim().min(1, "Organization required"),
  website: z.string().trim().url("Invalid web address").optional().or(z.literal('')),
});

// --- SECURITY ---
const SecurityUpdateSchema = z.object({
  currentPassword: z.string().min(1, "Current key required"),
  newPassword: z.string().min(8, "New key too short, min 8 char"),
});

export const SettingsPayload = z.object({
  agentConfig: AgentConfigSchema,
  profile: ProfileUpdateSchema,
  security: SecurityUpdateSchema,
}).partial();

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(PASSWORD_MIN_LENGTH, "Password must be at least 8 characters"),
});

// 1. BASE OBJECT
export const LeadInputBase = z.object({
  name: z.string().trim().min(1, "Name is required"),
  phone: z
    .string()
    .trim()
    .min(5, "Phone number too short")
    // This regex allows an optional '+' followed by only digits
    .regex(/^\+?[0-9]+$/, "Invalid phone number format"),
  platform: z.enum([...SUPPORTED_PLATFORMS] as [string, ...string[]]),
});

export const LeadInputSchema = LeadInputBase;

export const BulkImportSchema = z.array(LeadInputSchema);

export const SendMessageSchema = z.object({
  text: z.string().trim().min(1, "Message text is required").max(2000, "Message too long"),
});


// --- PASSWORD RESET FLOW ---

export const ForgotPasswordRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const VerifyResetOtpSchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().trim().length(6, "Code must be exactly 6 digits"),
});

export const ResetPasswordSchema = z.object({
  resetToken: z.string().min(1, "Reset token is required"),
  newPassword: z.string().min(PASSWORD_MIN_LENGTH, "Password must be at least 8 characters"),
});

// TYPES
export type LoginDto = z.infer<typeof LoginSchema>;
export type SignupDto = z.infer<typeof SignupSchema>;
export type VerifyEmailInput = z.infer<typeof VerifyEmailSchema>;
export type BusinessIdentityDto = z.infer<typeof BusinessIdentitySchema>;
export type SettingsDto = z.infer<typeof SettingsPayload>;
export type ChangePasswordDto = z.infer<typeof ChangePasswordSchema>;
export type LeadCreate = z.infer<typeof LeadInputSchema>;
export type BulkImportPayload = z.infer<typeof BulkImportSchema>;
export type SendMessagePayload = z.infer<typeof SendMessageSchema>;
export type Integrations = z.infer<typeof IntegrationsSchema>;
export type ForgotPasswordRequestDto = z.infer<typeof ForgotPasswordRequestSchema>;
export type VerifyResetOtpDto = z.infer<typeof VerifyResetOtpSchema>;
export type ResetPasswordDto = z.infer<typeof ResetPasswordSchema>;