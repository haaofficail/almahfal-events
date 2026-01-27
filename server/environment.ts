/**
 * نظام إدارة البيئات - منصة محفل
 * فصل واضح بين Demo و Production
 */

export type Environment = "demo" | "production";

export function getCurrentEnvironment(): Environment {
  const env = process.env.MAHFAL_ENV || process.env.NODE_ENV;
  return env === "production" ? "production" : "demo";
}

export function isProduction(): boolean {
  return getCurrentEnvironment() === "production";
}

export function isDemo(): boolean {
  return getCurrentEnvironment() === "demo";
}

export interface EnvConfig {
  useFixedOTP: boolean;
  fixedOTPValue: string;
  allowManualSubscriptionActivation: boolean;
  skipStripeWebhookVerification: boolean;
  otpSendLimit: number;
  otpVerifyLimit: number;
  apiRequestLimit: number;
  requireWebhookSignature: boolean;
  logSensitiveData: boolean;
}

export function getEnvConfig(): EnvConfig {
  const env = getCurrentEnvironment();
  
  if (env === "production") {
    console.log("[Environment] Running in production mode");
    return {
      useFixedOTP: false,
      fixedOTPValue: "",
      allowManualSubscriptionActivation: false,
      skipStripeWebhookVerification: false,
      otpSendLimit: 3,
      otpVerifyLimit: 5,
      apiRequestLimit: 100,
      requireWebhookSignature: true,
      logSensitiveData: false,
    };
  }
  
  console.log("[Environment] Running in demo mode");
  console.log("[Environment] Demo mode enabled - Fixed OTP and manual activation allowed");
  return {
    useFixedOTP: true,
    fixedOTPValue: "123456",
    allowManualSubscriptionActivation: true,
    skipStripeWebhookVerification: true,
    otpSendLimit: 10,
    otpVerifyLimit: 20,
    apiRequestLimit: 1000,
    requireWebhookSignature: false,
    logSensitiveData: true,
  };
}

const DEMO_PHONE_NUMBERS = [
  "966500000001", "966500000002", "966500000003",
  "966500000004", "966500000005", "966500000006",
];

export function isDemoPhoneNumber(phone: string): boolean {
  const normalized = phone.replace(/[^0-9]/g, "");
  return DEMO_PHONE_NUMBERS.includes(normalized);
}

export function getFixedOTP(phone: string): string | null {
  const config = getEnvConfig();
  if (!config.useFixedOTP) return null;
  if (isDemoPhoneNumber(phone)) return config.fixedOTPValue;
  return null;
}

export function canManuallyActivateSubscription(): boolean {
  return getEnvConfig().allowManualSubscriptionActivation;
}

export function shouldSkipStripeVerification(): boolean {
  return getEnvConfig().skipStripeWebhookVerification;
}

export const ENVIRONMENT = {
  current: getCurrentEnvironment(),
  isProduction: isProduction(),
  isDemo: isDemo(),
};
