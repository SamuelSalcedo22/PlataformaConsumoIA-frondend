import type { PlanType } from "../types";

interface Props {
  plan: PlanType;
}

const PLAN_CLASS: Record<PlanType, string> = {
  FREE: "badge badge-free",
  PRO: "badge badge-pro",
  ENTERPRISE: "badge badge-enterprise"
};

export function PlanBadge({ plan }: Props) {
  return <span className={PLAN_CLASS[plan]}>{plan}</span>;
}
