import { z } from 'zod';
import { SUPPORTED_PLATFORMS, DEFAULT_PLATFORM } from '../../shared/src/constants';

const MAX_TEXT_LENGTH = 1000;
const MAX_LONG_TEXT_LENGTH = 3000;
const PASSWORD_MIN_LENGTH = 8;

export const LoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(PASSWORD_MIN_LENGTH, "Password must be at least 8 characters")
});

export const SignupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(PASSWORD_MIN_LENGTH, "Password must be at least 8 characters"),
});

// --- KNOWLEDGE BASE: COMPANY (Made Critical Fields Required) ---
export const CompanyDetailsSchema = z.object({
  companyName: z.string().trim().min(1, "Company Name is required").max(100),
  industry: z.string().trim().min(1, "Industry is required").max(100),
  
  // ESSENTIAL: The AI needs to know who you are and what makes you special.
  missionStatement: z.string().trim().min(10, "Mission Statement is required (min 10 chars)").max(MAX_TEXT_LENGTH),
  uniqueSellingPoint: z.string().trim().min(10, "USP is required (min 10 chars)").max(MAX_TEXT_LENGTH),
  targetAudience: z.string().trim().min(5, "Target Audience is required").max(MAX_TEXT_LENGTH),

  // Operational (Optional but recommended)
  website: z.string().trim().url("Must be a valid URL").optional().or(z.literal('')),
  contactEmail: z.string().trim().email("Invalid contact email").optional().or(z.literal('')),
  contactPhone: z.string().trim().max(20).optional(),
  operatingHours: z.string().trim().max(100).optional(),
  brandTone: z.string().trim().max(100).optional(),
});

// --- KNOWLEDGE BASE: PRODUCT (Made Critical Fields Required) ---
export const ProductDetailsSchema = z.object({
  productName: z.string().trim().min(1, "Product Name is required").max(100),
  pricingModel: z.string().trim().min(1, "Pricing Model is required").max(MAX_TEXT_LENGTH),
  
  // ESSENTIAL: The AI cannot sell a product it doesn't understand.
  description: z.string().trim().min(20, "Product Description is required (min 20 chars)").max(MAX_LONG_TEXT_LENGTH),
  painPoints: z.string().trim().min(10, "Pain Points are required").max(MAX_LONG_TEXT_LENGTH),
  keyFeatures: z.string().trim().min(10, "Key Features are required").max(MAX_LONG_TEXT_LENGTH),
  
  // Sales Context (Optional but helpful)
  pricingTiers: z.string().trim().max(MAX_LONG_TEXT_LENGTH).optional(),
  activeOffers: z.string().trim().max(MAX_TEXT_LENGTH).optional(),
  competitors: z.string().trim().max(MAX_TEXT_LENGTH).optional(),
  objections: z.string().trim().max(MAX_LONG_TEXT_LENGTH).optional(),
  guaranteePolicy: z.string().trim().max(MAX_TEXT_LENGTH).optional(),
  caseStudies: z.string().trim().max(MAX_LONG_TEXT_LENGTH).optional(),
});

export const KnowledgebasePayload = z.object({
  companyDetails: CompanyDetailsSchema,
  productDetails: ProductDetailsSchema
});

// --- SETTINGS: AGENT CONFIG (Greeting is now Required) ---
const AgentConfigSchema = z.object({
  botName: z.string().trim().min(1, "Bot Name cannot be empty").default('Agent'),
  language: z.string().trim().default('en-US'),
  
  // ESSENTIAL: The conversation starter.
  greeting: z.string().trim().min(5, "Greeting is required (min 5 chars)").max(500, "Greeting too long"),
  
  tone: z.enum(['Professional', 'Friendly', 'Urgent', 'Witty']).default('Professional'),
  emojiUsage: z.enum(['None', 'Minimal', 'Moderate', 'Heavy']).default('Minimal'),
  responseLength: z.enum(['Concise', 'Moderate', 'Detailed']).default('Concise'),
  typingDelay: z.coerce.number().min(0).max(10).default(2),
});

// --- SETTINGS: INTEGRATIONS (Logic unchanged) ---
const IntegrationsSchema = z.object({
  twilioAccountSid: z.string().trim().optional().or(z.literal('')),
  twilioAuthToken: z.string().trim().optional().or(z.literal('')),
  twilioPhoneNumber: z.string().trim().optional().or(z.literal('')),
  telegramBotToken: z.string().trim().optional().or(z.literal('')),
  
  emailProvider: z.enum(['smtp', 'resend', 'sendgrid']).default('smtp'),
  smtpHost: z.string().trim().optional().or(z.literal('')),
  smtpPort: z.coerce.number().min(1).max(65535).default(587).optional().or(z.literal('')),
  smtpUser: z.string().trim().optional().or(z.literal('')),
  smtpPass: z.string().trim().optional().or(z.literal('')),
})
.superRefine((data, ctx) => {
  const hasSid = data.twilioAccountSid && data.twilioAccountSid.length > 0;
  const hasToken = data.twilioAuthToken && data.twilioAuthToken.length > 0;
  const hasNumber = data.twilioPhoneNumber && data.twilioPhoneNumber.length > 0;

  if (hasSid || hasToken || hasNumber) {
    if (!hasSid) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Account SID is required", path: ["twilioAccountSid"] });
    if (!hasToken) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Auth Token is required", path: ["twilioAuthToken"] });
    if (!hasNumber) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "From Number is required", path: ["twilioPhoneNumber"] });
  }

  const hasHost = data.smtpHost && data.smtpHost.length > 0;
  const hasUser = data.smtpUser && data.smtpUser.length > 0;
  const hasPass = data.smtpPass && data.smtpPass.length > 0;

  if (hasHost || hasUser || hasPass) {
    if (!hasHost) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "SMTP Host is required", path: ["smtpHost"] });
    if (!hasUser) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "SMTP Username is required", path: ["smtpUser"] });
    if (!hasPass) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "SMTP Password is required", path: ["smtpPass"] });
  }
});

// --- SETTINGS: PROFILE ---
const ProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(1, "Full Name is required").max(100),
  email: z.string().trim().email("Invalid email address"),
  companyName: z.string().trim().min(1, "Company Name is required").max(100),
  
  // Optional Fields
  website: z.string().trim().url("Valid Website URL is required").optional().or(z.literal('')),
  phoneNumber: z.string().trim().max(20).optional().or(z.literal('')),
  jobTitle: z.string().trim().max(100).optional().or(z.literal('')),
  location: z.string().trim().max(100).optional().or(z.literal('')),
});

export const SettingsPayload = z.object({
  agentConfig: AgentConfigSchema,
  integrations: IntegrationsSchema,
  profile: ProfileUpdateSchema,
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(PASSWORD_MIN_LENGTH, "Password must be at least 8 characters"),
});

// 1. BASE OBJECT
export const LeadInputBase = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email format").optional().or(z.literal('')),
  phone: z.string().trim().min(5, "Phone number too short").optional().or(z.literal('')),
  platform: z.enum([...SUPPORTED_PLATFORMS] as [string, ...string[]]).optional().default(DEFAULT_PLATFORM),
});

// 2. REFINED SCHEMA
export const LeadInputSchema = LeadInputBase.refine((data) => {
  const hasEmail = data.email && data.email.length > 0;
  const hasPhone = data.phone && data.phone.length > 0;
  return hasEmail || hasPhone;
}, {
  message: "Lead must have either an Email or a Phone Number",
  path: ["email"]
});

export const BulkImportSchema = z.array(LeadInputSchema);

export const SendMessageSchema = z.object({
  text: z.string().trim().min(1, "Message text is required").max(2000, "Message too long"),
});

// TYPES
export type LoginDto = z.infer<typeof LoginSchema>;
export type SignupDto = z.infer<typeof SignupSchema>;
export type CompanyDetailsDto = z.infer<typeof CompanyDetailsSchema>;
export type ProductDetailsDto  = z.infer<typeof ProductDetailsSchema>;
export type KnowledgebaseDto  = z.infer<typeof KnowledgebasePayload>;
export type SettingsDto = z.infer<typeof SettingsPayload>;
export type ChangePasswordDto = z.infer<typeof ChangePasswordSchema>;
export type LeadCreate = z.infer<typeof LeadInputSchema>;
export type BulkImportPayload = z.infer<typeof BulkImportSchema>;
export type SendMessagePayload = z.infer<typeof SendMessageSchema>;