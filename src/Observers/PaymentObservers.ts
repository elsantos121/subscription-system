import { Invoice } from "../Models/Invoice";
import { User } from "../Models/User";
import { Subscription } from "../Models/Subscription";
import { NotificationFactory } from "../Factories/NotificationFactory";
import { IInvoiceRepository } from "../Repositories/IRepositories";
import { IUserRepository } from "../Repositories/IRepositories";

// ============================================================
// PATRÓN OBSERVER — Eventos post-pago
// PaymentService (Subject) notifica a todos los observers
// SOLID-O: Nuevo observer = nueva clase, sin tocar el Subject
// SOLID-D: Subject depende de IPaymentObserver, no concretos
// ============================================================

export interface IPaymentObserver {
  onPaymentSuccess(
    user: User,
    subscription: Subscription,
    invoice: Invoice
  ): void;
}

// --- Observer 1: Genera y envía la factura por el canal preferido ---

export class InvoiceNotificationObserver implements IPaymentObserver {
  constructor(
    private readonly invoiceRepo: IInvoiceRepository,
    private readonly userRepo: IUserRepository
  ) {}

  onPaymentSuccess(user: User, subscription: Subscription, invoice: Invoice): void {
    // Persiste la factura
    this.invoiceRepo.save(invoice);

    // Envía la factura via el canal preferido del usuario (usa Factory)
    const notifier = NotificationFactory.create(user.notificationPreference);
    notifier.send(
      user.email || user.phone,
      `Factura #${invoice.id} - ${subscription.plan.name}`,
      `Tu pago de $${invoice.total.toFixed(2)} fue procesado exitosamente. ` +
        `Próxima renovación: ${subscription.renewalDate.toLocaleDateString()}`
    );

    console.log(`  [InvoiceObserver] Factura ${invoice.id} guardada y enviada.`);
  }
}

// --- Observer 2: Actualiza métricas de ingresos ---

export class MetricsServiceObserver implements IPaymentObserver {
  private totalRevenue: number = 0;
  private totalTransactions: number = 0;

  onPaymentSuccess(_user: User, _subscription: Subscription, invoice: Invoice): void {
    this.totalRevenue += invoice.total;
    this.totalTransactions++;
    console.log(
      `  [MetricsObserver] Ingreso registrado: +$${invoice.total.toFixed(2)} | ` +
        `Total acumulado: $${this.totalRevenue.toFixed(2)} | ` +
        `Transacciones: ${this.totalTransactions}`
    );
  }

  getStats() {
    return {
      totalRevenue: this.totalRevenue,
      totalTransactions: this.totalTransactions,
    };
  }
}

// --- Observer 3: Activa accesos premium del usuario ---

export class AccessControlObserver implements IPaymentObserver {
  constructor(private readonly userRepo: IUserRepository) {}

  onPaymentSuccess(user: User, subscription: Subscription, _invoice: Invoice): void {
    if (subscription.plan.priceMonthly > 0) {
      user.isPremium = true;
      this.userRepo.update(user);
      console.log(
        `  [AccessObserver] Acceso PREMIUM activado para el usuario "${user.name}".`
      );
    }
  }
}
