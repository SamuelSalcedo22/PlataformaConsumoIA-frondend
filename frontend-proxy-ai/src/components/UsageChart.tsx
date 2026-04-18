import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { DailyUsageItem } from "../types";

interface Props {
  history: DailyUsageItem[];
}

export function UsageChart({ history }: Props) {
  const data = history.map((item) => ({
    ...item,
    shortDate: item.date.slice(5)
  }));

  return (
    <div className="card chart-card">
      <div className="section-title-row">
        <h3>Historial de uso</h3>
        <span className="muted">Últimos 7 días</span>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="shortDate" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="tokensUsed" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
