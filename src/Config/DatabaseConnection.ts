import { User } from "../Models/User";
import { Subscription } from "../Models/Subscription";
import { Invoice } from "../Models/Invoice";

// ============================================================
// PATRÓN SINGLETON — DatabaseConnection
// Base de datos en memoria: única instancia en toda la app
// ============================================================

export class DatabaseConnection {
  private static instance: DatabaseConnection | null = null;

  // Tablas en memoria
  public users: Map<string, User> = new Map();
  public subscriptions: Map<string, Subscription> = new Map();
  public invoices: Map<string, Invoice> = new Map();

  private constructor() {
    console.log("  [DB] Conexión a base de datos en memoria inicializada.");
  }

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }
}
