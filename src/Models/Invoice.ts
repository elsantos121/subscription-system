// ============================================================
// MODELO — Invoice
// Entidad pura que representa una factura de pago
// ============================================================

export type InvoiceStatus = "paid" | "pending" | "failed";

export class Invoice {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly subscriptionId: string,
    public readonly amount: number,
    public readonly tax: number,
    public readonly total: number,
    public status: InvoiceStatus = "pending",
    public readonly issuedAt: Date = new Date()
  ) {}
}
