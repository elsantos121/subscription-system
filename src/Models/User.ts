// ============================================================
// MODELO — User
// Entidad pura de datos. No contiene lógica de negocio.
// ============================================================

export type NotificationPreference = "email" | "sms" | "push";

export class User {
  constructor(
    public readonly id: string,
    public name: string,
    public email: string,
    public phone: string,
    public notificationPreference: NotificationPreference,
    public isPremium: boolean = false,
    public readonly createdAt: Date = new Date()
  ) {}
}
