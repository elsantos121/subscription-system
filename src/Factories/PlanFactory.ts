import { Plan, FreePlan, BasicPlan, PremiumPlan, EnterprisePlan } from "../Models/Plan";

// ============================================================
// PATRÓN FACTORY METHOD — Planes de Suscripción
// El cliente solicita un plan por ID sin conocer la clase concreta
// ============================================================

export type PlanId = "free" | "basic" | "premium" | "enterprise";

export class PlanFactory {
  static create(planId: PlanId): Plan {
    switch (planId) {
      case "free":
        return new FreePlan();
      case "basic":
        return new BasicPlan();
      case "premium":
        return new PremiumPlan();
      case "enterprise":
        return new EnterprisePlan();
      default:
        const _exhaustive: never = planId;
        throw new Error(`Plan desconocido: ${_exhaustive}`);
    }
  }

  static getAvailablePlans(): Plan[] {
    return [new FreePlan(), new BasicPlan(), new PremiumPlan(), new EnterprisePlan()];
  }
}
