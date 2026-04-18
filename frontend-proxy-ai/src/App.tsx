import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  estimateTokens,
  generateText,
  getQuotaHistory,
  getQuotaStatus,
  upgradePlan
} from "./lib/api";
import { PlanBadge } from "./components/PlanBadge";
import { QuotaProgress } from "./components/QuotaProgress";
import { RateLimitCountdown } from "./components/RateLimitCountdown";
import { UsageChart } from "./components/UsageChart";
import { UpgradeModal } from "./components/UpgradeModal";
import type {
  ApiErrorResponse,
  ChatMessage,
  QuotaHistoryResponse,
  QuotaStatusResponse
} from "./types";

const DEMO_USERS = ["demo-free", "demo-pro", "demo-enterprise"];

const initialStatus: QuotaStatusResponse = {
  userId: "demo-free",
  currentPlan: "FREE",
  tokensUsed: 0,
  tokensRemaining: 50000,
  monthlyTokenLimit: 50000,
  resetDate: new Date().toISOString(),
  requestsUsedThisMinute: 0,
  requestsRemainingThisMinute: 10,
  rateLimitPerMinute: 10,
  rateLimitResetInSeconds: 0
};

const initialHistory: QuotaHistoryResponse = {
  userId: "demo-free",
  history: []
};

export default function App() {
  const [selectedUser, setSelectedUser] = useState<string>("demo-free");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: crypto.randomUUID(),
      role: "system",
      text: "Bienvenido. Esta interfaz consume un backend con cadena Proxy: Rate Limit → Quota → Servicio real."
    }
  ]);
  const [status, setStatus] = useState<QuotaStatusResponse>(initialStatus);
  const [history, setHistory] = useState<QuotaHistoryResponse>(initialHistory);
  const [loading, setLoading] = useState(false);
  const [upgradeLoading, setUpgradeLoading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [feedback, setFeedback] = useState<string>("");

  const estimatedTokens = useMemo(() => estimateTokens(prompt), [prompt]);
  const sendDisabled =
    loading ||
    !prompt.trim() ||
    (status.rateLimitPerMinute > 0 && countdown > 0) ||
    (status.tokensRemaining === 0 && status.monthlyTokenLimit > 0);

  const loadDashboardData = async (userId: string) => {
    const [statusData, historyData] = await Promise.all([
      getQuotaStatus(userId),
      getQuotaHistory(userId)
    ]);

    setStatus(statusData);
    setHistory(historyData);
    setCountdown(statusData.rateLimitResetInSeconds);
  };

  useEffect(() => {
    loadDashboardData(selectedUser).catch((error: unknown) => {
      console.error(error);
      setFeedback("No se pudo cargar la información inicial del backend.");
    });
  }, [selectedUser]);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setInterval(() => {
      setCountdown((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    const poller = window.setInterval(() => {
      loadDashboardData(selectedUser).catch(() => undefined);
    }, 10000);

    return () => window.clearInterval(poller);
  }, [selectedUser]);

  const appendMessage = (role: ChatMessage["role"], text: string, meta?: string) => {
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role,
        text,
        meta
      }
    ]);
  };

  const handleSendPrompt = async () => {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) return;

    setFeedback("");
    appendMessage("user", cleanPrompt, `Estimado: ~${estimatedTokens} tokens`);
    setPrompt("");
    setLoading(true);

    try {
      const response = await generateText(selectedUser, {
        prompt: cleanPrompt,
        requestedTokens: estimatedTokens
      });

      appendMessage(
        "assistant",
        response.data.generatedText,
        `Consumidos: ${response.data.tokensConsumed} tokens`
      );

      await loadDashboardData(selectedUser);
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error) && error.response) {
        const { status: httpStatus, data, headers } = error.response;

        if (httpStatus === 429) {
          const retryAfterHeader = headers["retry-after"];
          const retryAfter = Number(retryAfterHeader ?? 0);
          setCountdown(Number.isNaN(retryAfter) ? 0 : retryAfter);
          setFeedback(data?.message || "Límite por minuto alcanzado.");
        } else if (httpStatus === 402) {
          setShowUpgradeModal(true);
          setFeedback(data?.message || "Tu cuota mensual se agotó.");
        } else {
          setFeedback(data?.message || "Ocurrió un error inesperado.");
        }
      } else {
        setFeedback("No se pudo conectar con el backend.");
      }
    } finally {
      setLoading(false);
      loadDashboardData(selectedUser).catch(() => undefined);
    }
  };

  const handleUpgrade = async () => {
    setUpgradeLoading(true);
    setFeedback("");

    try {
      const response = await upgradePlan(selectedUser);
      setShowUpgradeModal(false);
      setFeedback(response.message);
      await loadDashboardData(selectedUser);
    } catch (error) {
      console.error(error);
      setFeedback("No se pudo completar la simulación de upgrade.");
    } finally {
      setUpgradeLoading(false);
    }
  };

  return (
    <>
      <UpgradeModal
        open={showUpgradeModal}
        loading={upgradeLoading}
        onClose={() => setShowUpgradeModal(false)}
        onConfirm={handleUpgrade}
      />

      <div className="app-shell">
        <header className="hero-card">
          <div>
            <p className="eyebrow">Taller patrón Proxy</p>
            <h1>Plataforma de consumo de IA</h1>
            <p className="hero-copy">
              Demo completa con rate limiting, cuotas por plan, historial de uso y simulación de
              upgrade.
            </p>
          </div>

          <div className="hero-actions">
            <div className="select-block">
              <label htmlFor="user-select">Usuario demo</label>
              <select
                id="user-select"
                value={selectedUser}
                onChange={(event) => setSelectedUser(event.target.value)}
              >
                {DEMO_USERS.map((user) => (
                  <option key={user} value={user}>
                    {user}
                  </option>
                ))}
              </select>
            </div>

            <div className="plan-box">
              <span className="muted">Plan actual</span>
              <PlanBadge plan={status.currentPlan} />
            </div>
          </div>
        </header>

        <main className="layout-grid">
          <section className="left-column">
            <div className="card chat-card">
              <div className="section-title-row">
                <h2>Chat IA</h2>
                <span className="muted">Backend real conectado</span>
              </div>

              <div className="chat-messages">
                {messages.map((message) => (
                  <article key={message.id} className={`message message-${message.role}`}>
                    <div className="message-role">
                      {message.role === "user"
                        ? "Tú"
                        : message.role === "assistant"
                          ? "IA"
                          : "Sistema"}
                    </div>
                    <p>{message.text}</p>
                    {message.meta ? <small>{message.meta}</small> : null}
                  </article>
                ))}
              </div>

              <div className="composer">
                <textarea
                  placeholder="Escribe un prompt..."
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  rows={5}
                />
                <div className="composer-footer">
                  <div className="composer-hints">
                    <span>Estimado: ~{estimatedTokens} tokens</span>
                    {countdown > 0 ? <span>Reintento en {countdown}s</span> : null}
                  </div>
                  <button className="primary-button" onClick={handleSendPrompt} disabled={sendDisabled}>
                    {loading ? "Generando..." : "Enviar"}
                  </button>
                </div>
              </div>

              {feedback ? <div className="feedback-box">{feedback}</div> : null}
            </div>
          </section>

          <aside className="right-column">
            <QuotaProgress
              used={status.tokensUsed}
              remaining={status.tokensRemaining}
              limit={status.monthlyTokenLimit}
            />

            <RateLimitCountdown
              used={status.requestsUsedThisMinute}
              remaining={status.requestsRemainingThisMinute}
              limit={status.rateLimitPerMinute}
              resetInSeconds={countdown}
            />
          </aside>

          <section className="bottom-section">
            <UsageChart history={history.history} />
          </section>
        </main>
      </div>
    </>
  );
}
