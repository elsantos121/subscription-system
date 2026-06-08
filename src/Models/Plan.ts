// ============================================================
// MODELO — Plan (Base abstracta + implementaciones concretas)
// SOLID-L: FreePlan y PremiumPlan son intercambiables con Plan
// SOLID-O: Nuevos planes se agregan creando clases, no modificando
// ============================================================

export abstract class Plan {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly priceMonthly: number,
    public readonly features: string[]
  ) {}

  abstract getDescription(): string;
  abstract canAccessFeature(feature: string): boolean;
}

export class FreePlan extends Plan {
  constructor() {
    super("free", "Plan Gratuito", 0, ["Acceso básico", "1 proyecto"]);
  }

  getDescription(): string {
    return `${this.name} - Sin costo, funcionalidades limitadas.`;
  }

  canAccessFeature(feature: string): boolean {
    return this.features.includes(feature);
  }
}

export class BasicPlan extends Plan {
  constructor() {
    super("basic", "Plan Básico", 9.99, [
      "Acceso básico",
      "5 proyectos",
      "Soporte por email",
    ]);
  }

  getDescription(): string {
    return `${this.name} - $${this.priceMonthly}/mes. Ideal para individuos.`;
  }

  canAccessFeature(feature: string): boolean {
    return this.features.includes(feature);
  }
}

export class PremiumPlan extends Plan {
  constructor() {
    super("premium", "Plan Premium", 29.99, [
      "Acceso básico",
      "Proyectos ilimitados",
      "Soporte prioritario",
      "API Access",
      "Analytics avanzados",
    ]);
  }

  getDescription(): string {
    return `${this.name} - $${this.priceMonthly}/mes. Para equipos y profesionales.`;
  }

  canAccessFeature(feature: string): boolean {
    return true; // Premium accede a todo
  }
}

export class EnterprisePlan extends Plan {
  constructor() {
    super("enterprise", "Plan Enterprise", 99.99, [
      "Todo Premium",
      "SLA garantizado",
      "Manager dedicado",
      "SSO / SAML",
      "Auditoría avanzada",
    ]);
  }

  getDescription(): string {
    return `${this.name} - $${this.priceMonthly}/mes. Solución empresarial completa.`;
  }

  canAccessFeature(_feature: string): boolean {
    return true;
  }
}
