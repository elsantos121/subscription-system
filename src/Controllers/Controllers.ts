import { User, NotificationPreference } from "../Models/User";
import { Subscription } from "../Models/Subscription";
import { Invoice } from "../Models/Invoice";
import { UserService, SubscriptionService, PaymentService } from "../Services/Services";
import { PlanFactory, PlanId } from "../Factories/PlanFactory";

// ============================================================
// CONTROLADORES — MVC Controller Layer
// SOLID-S: Solo coordinan el flujo. No contienen lógica de negocio.
// SOLID-D: Dependen de servicios via constructor injection.
// ============================================================

export class UserController {
  constructor(private readonly userService: UserService) {}

  register(
    name: string,
    email: string,
    phone: string,
    notificationPreference: NotificationPreference
  ): { success: boolean; user?: User; error?: string } {
    try {
      const user = this.userService.registerUser(name, email, phone, notificationPreference);
      return { success: true, user };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  getUser(id: string): { success: boolean; user?: User; error?: string } {
    try {
      const user = this.userService.getUserById(id);
      return { success: true, user };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  listUsers(): User[] {
    return this.userService.listUsers();
  }
}

export class SubscriptionController {
  constructor(
    private readonly subscriptionService: SubscriptionService,
    private readonly paymentService: PaymentService
  ) {}

  subscribeToPlan(
    userId: string,
    planId: PlanId
  ): { success: boolean; subscription?: Subscription; error?: string } {
    try {
      const plan = PlanFactory.create(planId);
      const subscription = this.subscriptionService.subscribe(userId, plan);
      return { success: true, subscription };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  processPayment(
    userId: string,
    subscriptionId: string
  ): { success: boolean; invoice?: Invoice; error?: string } {
    try {
      const invoice = this.paymentService.processPayment(userId, subscriptionId);
      return { success: true, invoice };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  getSubscription(userId: string): { success: boolean; subscription?: Subscription; error?: string } {
    try {
      const sub = this.subscriptionService.getSubscriptionByUser(userId);
      if (!sub) return { success: false, error: "No hay suscripción activa." };
      return { success: true, subscription: sub };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
}
