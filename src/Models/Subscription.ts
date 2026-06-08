import { Plan } from "./Plan";

// ============================================================
// MODELO — Subscription
// Entidad pura que representa la relación usuario-plan
// ============================================================

export type SubscriptionStatus = "active" | "cancelled" | "expired" | "pending";

export class Subscription {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly plan: Plan,
    public status: SubscriptionStatus = "pending",
    public readonly startDate: Date = new Date(),
    public renewalDate: Date = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  ) {}
}
