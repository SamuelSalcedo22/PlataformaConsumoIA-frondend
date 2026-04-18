export type PlanType = "FREE" | "PRO" | "ENTERPRISE";

export interface GenerationRequest {
  prompt: string;
  requestedTokens?: number;
}

export interface GenerationResponse {
  userId: string;
  prompt: string;
  generatedText: string;
  tokensConsumed: number;
  tokensRemaining: number;
  currentPlan: PlanType;
  requestsRemainingThisMinute: number;
  generatedAt: string;
}

export interface DailyUsageItem {
  date: string;
  tokensUsed: number;
}

export interface QuotaHistoryResponse {
  userId: string;
  history: DailyUsageItem[];
}

export interface QuotaStatusResponse {
  userId: string;
  currentPlan: PlanType;
  tokensUsed: number;
  tokensRemaining: number;
  monthlyTokenLimit: number;
  resetDate: string;
  requestsUsedThisMinute: number;
  requestsRemainingThisMinute: number;
  rateLimitPerMinute: number;
  rateLimitResetInSeconds: number;
}

export interface UpgradePlanResponse {
  userId: string;
  previousPlan: PlanType;
  currentPlan: PlanType;
  message: string;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  meta?: string;
}
