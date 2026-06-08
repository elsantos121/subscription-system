// ============================================================
// PATRÓN SINGLETON — AppConfig
// Garantiza una única instancia de configuración global
// ============================================================

export class AppConfig {
  private static instance: AppConfig | null = null;

  public readonly appName: string = "SubsManager Pro";
  public readonly version: string = "1.0.0";
  public readonly currency: string = "USD";
  public readonly taxRate: number = 0.21;

  private constructor() {}

  public static getInstance(): AppConfig {
    if (!AppConfig.instance) {
      AppConfig.instance = new AppConfig();
    }
    return AppConfig.instance;
  }
}
