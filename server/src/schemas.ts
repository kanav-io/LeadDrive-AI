import { z } from 'zod';

export const LeadCreateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

export const LeadUpdateSchema = z.object({
  status: z.string().optional(),
  name: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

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
  //name: z.string().min(1).optional(),
  //website: z.string().url().optional(),
  //address: z.string().optional(),
  //industry: z.string().optional(),
  //tags: z.array(z.string()).optional(),
});

export const ProductDetailsSchema = z.object({
  productName: z.string().min(1).optional(),
  pricingModel: z.string().min(1).optional(),
  keyFeatures: z.string().min(1).optional(),
  competitors: z.string().min(1).optional(),
  objections: z.string().min(1).optional()
  //productName: z.string().min(1).optional(),
  //description: z.string().optional(),
  //pricing: z.record(z.string(), z.any()).optional(),
  //features: z.array(z.string()).optional(),
  //docsUrl: z.string().url().optional(),
});

export const KnowledgebasePayload = z.object({
  companyDetails: CompanyDetailsSchema.optional(),
  productDetails: ProductDetailsSchema.optional()
});

export type LeadCreate = z.infer<typeof LeadCreateSchema>;
export type LeadUpdate = z.infer<typeof LeadUpdateSchema>;
export type LoginDto = z.infer<typeof LoginSchema>;
export type SignupDto = z.infer<typeof SignupSchema>;
export type CompanyDetailsDto = z.infer<typeof CompanyDetailsSchema>;
export type ProductDetailsDto  = z.infer<typeof ProductDetailsSchema>;
export type KnowledgebaseDto  = z.infer<typeof KnowledgebasePayload>;
