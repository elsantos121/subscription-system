import { DatabaseConnection } from "../Config/DatabaseConnection";
import { User } from "../Models/User";
import { Subscription } from "../Models/Subscription";
import { Invoice } from "../Models/Invoice";
import {
  IUserRepository,
  ISubscriptionRepository,
  IInvoiceRepository,
} from "./IRepositories";

// ============================================================
// IMPLEMENTACIONES CONCRETAS — Repositories
// Usan el Singleton DatabaseConnection para persistencia
// ============================================================

export class UserRepository implements IUserRepository {
  private db = DatabaseConnection.getInstance();

  findById(id: string): User | undefined {
    return this.db.users.get(id);
  }

  findByEmail(email: string): User | undefined {
    return [...this.db.users.values()].find((u) => u.email === email);
  }

  findAll(): User[] {
    return [...this.db.users.values()];
  }

  save(user: User): void {
    this.db.users.set(user.id, user);
  }

  update(user: User): void {
    this.db.users.set(user.id, user);
  }

  delete(id: string): void {
    this.db.users.delete(id);
  }
}

export class SubscriptionRepository implements ISubscriptionRepository {
  private db = DatabaseConnection.getInstance();

  findById(id: string): Subscription | undefined {
    return this.db.subscriptions.get(id);
  }

  findByUserId(userId: string): Subscription | undefined {
    return [...this.db.subscriptions.values()].find(
      (s) => s.userId === userId
    );
  }

  findAll(): Subscription[] {
    return [...this.db.subscriptions.values()];
  }

  save(subscription: Subscription): void {
    this.db.subscriptions.set(subscription.id, subscription);
  }

  update(subscription: Subscription): void {
    this.db.subscriptions.set(subscription.id, subscription);
  }

  delete(id: string): void {
    this.db.subscriptions.delete(id);
  }
}

export class InvoiceRepository implements IInvoiceRepository {
  private db = DatabaseConnection.getInstance();

  findById(id: string): Invoice | undefined {
    return this.db.invoices.get(id);
  }

  findByUserId(userId: string): Invoice[] {
    return [...this.db.invoices.values()].filter((i) => i.userId === userId);
  }

  save(invoice: Invoice): void {
    this.db.invoices.set(invoice.id, invoice);
  }
}
