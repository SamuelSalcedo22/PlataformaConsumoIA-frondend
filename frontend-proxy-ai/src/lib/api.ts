import axios from "axios";
import type {
  GenerationRequest,
  GenerationResponse,
  QuotaHistoryResponse,
  QuotaStatusResponse,
  UpgradePlanResponse
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

export const estimateTokens = (prompt: string) => {
  const trimmed = prompt.trim();
  if (!trimmed) return 0;
  return Math.max(30, Math.ceil(trimmed.length / 4) + 25);
};

export const getQuotaStatus = async (userId: string) => {
  const { data } = await api.get<QuotaStatusResponse>("/api/quota/status", {
    headers: { "X-User-Id": userId }
  });
  return data;
};

export const getQuotaHistory = async (userId: string) => {
  const { data } = await api.get<QuotaHistoryResponse>("/api/quota/history", {
    headers: { "X-User-Id": userId }
  });
  return data;
};

export const generateText = async (userId: string, payload: GenerationRequest) => {
  const response = await api.post<GenerationResponse>("/api/ai/generate", payload, {
    headers: { "X-User-Id": userId }
  });

  return response;
};

export const upgradePlan = async (userId: string) => {
  const { data } = await api.post<UpgradePlanResponse>(
    "/api/quota/upgrade",
    { targetPlan: "PRO" },
    {
      headers: { "X-User-Id": userId }
    }
  );

  return data;
};
