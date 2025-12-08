import { z } from 'zod';
import { SUPPORTED_PLATFORMS, DEFAULT_PLATFORM } from '../../shared/src/constants'

export const LoginSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string().min(6)
});

export const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string()
});

export const CompanyDetailsSchema = z.object({
  companyName: z.string().min(1).optional(),
  industry: z.string().min(1).optional(),
  missionStatement: z.string().min(1).optional(),
  targetAudience: z.string().min(1).optional(),
  brandTone: z.string().min(1).optional()
});

export const ProductDetailsSchema = z.object({
  productName: z.string().min(1).optional(),
  pricingModel: z.string().min(1).optional(),
  keyFeatures: z.string().min(1).optional(),
  competitors: z.string().min(1).optional(),
  objections: z.string().min(1).optional()
});

export const KnowledgebasePayload = z.object({
  companyDetails: CompanyDetailsSchema.optional(),
  productDetails: ProductDetailsSchema.optional()
});

const AgentConfigSchema = z.object({
  botName: z.string().optional().or(z.literal('')),
  language: z.string().default('en-US'),
  greeting: z.string().optional().or(z.literal('')),
  tone: z.string().default('Professional'),
  emojiUsage: z.string().default('Minimal'),
  responseLength: z.string().default('Concise'),
  typingDelay: z.coerce.number().default(2),
});

const IntegrationsSchema = z.object({
  twilioAccountSid: z.string().optional().or(z.literal('')),
  twilioAuthToken: z.string().optional().or(z.literal('')),
  twilioPhoneNumber: z.string().optional().or(z.literal('')),
  telegramBotToken: z.string().optional().or(z.literal('')),
  emailProvider: z.string().default('smtp'),
  smtpHost: z.string().optional().or(z.literal('')),
  smtpPort: z.coerce.number().optional().default(587),
  smtpUser: z.string().optional().or(z.literal('')),
  smtpPass: z.string().optional().or(z.literal('')),
});

const ProfileUpdateSchema = z.object({
  fullName: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),

  phoneNumber: z.string().optional().or(z.literal('')),
  jobTitle: z.string().optional().or(z.literal('')),
  companyName: z.string().optional().or(z.literal('')),
  website: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
});

export const SettingsPayload = z.object({
  agentConfig: AgentConfigSchema,
  integrations: IntegrationsSchema,
  profile: ProfileUpdateSchema,
});

export const LeadInputSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format").optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  platform: z.enum(SUPPORTED_PLATFORMS).optional().default(DEFAULT_PLATFORM),
});

export const BulkImportSchema = z.array(LeadInputSchema);

export const SendMessageSchema = z.object({
  text: z.string().min(1, "Message text is required"),
});

export type LoginDto = z.infer<typeof LoginSchema>;
export type SignupDto = z.infer<typeof SignupSchema>;
export type CompanyDetailsDto = z.infer<typeof CompanyDetailsSchema>;
export type ProductDetailsDto  = z.infer<typeof ProductDetailsSchema>;
export type KnowledgebaseDto  = z.infer<typeof KnowledgebasePayload>;
export type SettingsDto = z.infer<typeof SettingsPayload>;
export type LeadCreate = z.infer<typeof LeadInputSchema>;
export type BulkImportPayload = z.infer<typeof BulkImportSchema>;
export type SendMessagePayload = z.infer<typeof SendMessageSchema>;