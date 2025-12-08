export const SUPPORTED_PLATFORMS = ['whatsapp', 'email', 'sms', 'telegram'] as const;

export type PlatformType = typeof SUPPORTED_PLATFORMS[number];

export const DEFAULT_PLATFORM: PlatformType = 'whatsapp';