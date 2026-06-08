import { User } from "../Models/User";
import { Subscription } from "../Models/Subscription";
import { Invoice } from "../Models/Invoice";

// ============================================================
// PATRÓN REPOSITORY — Interfaces
// SOLID-I: Interfaces específicas por entidad, no una gigante
// SOLID-D: Los servicios dependen de estas abstracciones
// ============================================================

export interface IUserRepository {
  findById(id: string): User | undefined;
  findByEmail(email: string): User | undefined;
  findAll(): User[];
  save(user: User): void;
  update(user: User): void;
  delete(id: string): void;
}

export interface ISubscriptionRepository {
  findById(id: string): Subscription | undefined;
  findByUserId(userId: string): Subscription | undefined;
  findAll(): Subscription[];
  save(subscription: Subscription): void;
  update(subscription: Subscription): void;
  delete(id: string): void;
}

export interface IInvoiceRepository {
  findById(id: string): Invoice | undefined;
  findByUserId(userId: string): Invoice[];
  save(invoice: Invoice): void;
}
