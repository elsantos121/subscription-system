import { uuidv4 } from "../utils/uuid";
import { User, NotificationPreference } from "../Models/User";
import { Subscription } from "../Models/Subscription";
import { Invoice } from "../Models/Invoice";
import { Plan } from "../Models/Plan";
import {
  IUserRepository,
  ISubscriptionRepository,
  IInvoiceRepository,
} from "../Repositories/IRepositories";
import { IPaymentObserver } from "../Observers/PaymentObservers";
import { AppConfig } from "../Config/AppConfig";

// ============================================================
// SERVICIOS — Lógica de negocio pura
// SOLID-S: Cada servicio tiene una única responsabilidad
// SOLID-D: Dependen de interfaces, no de implementaciones
// ============================================================

// --- UserService ---

export class UserService {
  constructor(private readonly userRepo: IUserRepository) {}

  registerUser(
    name: string,
    email: string,
    phone: string,
    notificationPreference: NotificationPreference
  ): User {
    const existing = this.userRepo.findByEmail(email);
    if (existing) {
      throw new Error(`El usuario con email "${email}" ya existe.`);
    }

    const user = new User(uuidv4(), name, email, phone, notificationPreference);
    this.userRepo.save(user);
    console.log(`  [UserService] Usuario "${name}" registrado con ID: ${user.id}`);
    return user;
  }

  getUserById(id: string): User {
    const user = this.userRepo.findById(id);
    if (!user) throw new Error(`Usuario con ID "${id}" no encontrado.`);
    return user;
  }

  listUsers(): User[] {
    return this.userRepo.findAll();
  }
}

// --- SubscriptionService ---

export class SubscriptionService {
  constructor(
    private readonly subscriptionRepo: ISubscriptionRepository,
    private readonly userRepo: IUserRepository
  ) {}

  subscribe(userId: string, plan: Plan): Subscription {
    const user = this.userRepo.findById(userId);
    if (!user) throw new Error(`Usuario "${userId}" no encontrado.`);

    const existing = this.subscriptionRepo.findByUserId(userId);
    if (existing && existing.status === "active") {
      throw new Error(
        `El usuario ya tiene una suscripción activa al plan "${existing.plan.name}".`
      );
    }

    const subscription = new Subscription(uuidv4(), userId, plan, "pending");
    this.subscriptionRepo.save(subscription);
    console.log(
      `  [SubscriptionService] Suscripción creada para "${user.name}" → ${plan.name} (pendiente de pago)`
    );
    return subscription;
  }

  activateSubscription(subscriptionId: string): Subscription {
    const sub = this.subscriptionRepo.findById(subscriptionId);
    if (!sub) throw new Error(`Suscripción "${subscriptionId}" no encontrada.`);
    sub.status = "active";
    this.subscriptionRepo.update(sub);
    return sub;
  }

  getSubscriptionByUser(userId: string): Subscription | undefined {
    return this.subscriptionRepo.findByUserId(userId);
  }
}

// --- PaymentService (Subject del Observer) ---

export interface IPaymentProcessor {
  process(amount: number): boolean;
}

export class CreditCardProcessor implements IPaymentProcessor {
  process(amount: number): boolean {
    // Simulamos procesamiento exitoso
    console.log(`  [CreditCard] Procesando cargo de $${amount.toFixed(2)}...`);
    return true;
  }
}

export class PayPalProcessor implements IPaymentProcessor {
  process(amount: number): boolean {
    console.log(`  [PayPal] Procesando transferencia de $${amount.toFixed(2)}...`);
    return true;
  }
}

export class PaymentService {
  private observers: IPaymentObserver[] = [];

  constructor(
    private readonly subscriptionRepo: ISubscriptionRepository,
    private readonly userRepo: IUserRepository,
    private readonly invoiceRepo: IInvoiceRepository,
    private readonly paymentProcessor: IPaymentProcessor
  ) {}

  // Observer registration
  subscribe(observer: IPaymentObserver): void {
    this.observers.push(observer);
  }

  unsubscribe(observer: IPaymentObserver): void {
    this.observers = this.observers.filter((o) => o !== observer);
  }

  private notify(user: User, subscription: Subscription, invoice: Invoice): void {
    for (const observer of this.observers) {
      observer.onPaymentSuccess(user, subscription, invoice);
    }
  }

  // Core payment flow
  processPayment(userId: string, subscriptionId: string): Invoice {
    const user = this.userRepo.findById(userId);
    if (!user) throw new Error(`Usuario "${userId}" no encontrado.`);

    const subscription = this.subscriptionRepo.findById(subscriptionId);
    if (!subscription) throw new Error(`Suscripción "${subscriptionId}" no encontrada.`);

    const config = AppConfig.getInstance();
    const amount = subscription.plan.priceMonthly;
    const tax = amount * config.taxRate;
    const total = amount + tax;

    console.log(`  [PaymentService] Iniciando pago para "${user.name}"...`);
    const success = this.paymentProcessor.process(total);

    if (!success) {
      throw new Error("El procesador de pagos rechazó la transacción.");
    }

    // Crear factura
    const invoice = new Invoice(
      uuidv4(),
      userId,
      subscriptionId,
      amount,
      tax,
      total,
      "paid"
    );

    // Activar suscripción
    subscription.status = "active";
    this.subscriptionRepo.update(subscription);

    // Notificar a todos los observers (cadena reactiva)
    console.log(`  [PaymentService] Pago aprobado. Notificando observers...`);
    this.notify(user, subscription, invoice);

    return invoice;
  }
}
