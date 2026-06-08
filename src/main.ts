

// --- Config (Singletons) ---
import { AppConfig } from "./Config/AppConfig";
import { DatabaseConnection } from "./Config/DatabaseConnection";

// --- Repositories ---
import {
  UserRepository,
  SubscriptionRepository,
  InvoiceRepository,
} from "./Repositories/Repositories";

// --- Services ---
import {
  UserService,
  SubscriptionService,
  PaymentService,
  CreditCardProcessor,
} from "./Services/Services";

// --- Observers ---
import {
  InvoiceNotificationObserver,
  MetricsServiceObserver,
  AccessControlObserver,
} from "./Observers/PaymentObservers";

// --- Controllers ---
import { UserController, SubscriptionController } from "./Controllers/Controllers";

// --- View ---
import { ConsoleView } from "./Views/ConsoleView";

// --- Factories ---
import { PlanFactory } from "./Factories/PlanFactory";

// ═══════════════════════════════════════════════
//   CONTENEDOR IoC — Composición de dependencias
// ═══════════════════════════════════════════════

function bootstrap() {
  ConsoleView.header("Inicializando SubsManager Pro");

  // Singletons
  const config = AppConfig.getInstance();
  const db = DatabaseConnection.getInstance(); // Asegura única instancia
  console.log(`  [AppConfig] App: ${config.appName} v${config.version}`);
  console.log(`  [AppConfig] Moneda: ${config.currency} | IVA: ${config.taxRate * 100}%`);

  // Repositorios
  const userRepo = new UserRepository();
  const subscriptionRepo = new SubscriptionRepository();
  const invoiceRepo = new InvoiceRepository();

  // Procesador de pagos (inyectable — SOLID-O, SOLID-D)
  const paymentProcessor = new CreditCardProcessor();

  // Servicios
  const userService = new UserService(userRepo);
  const subscriptionService = new SubscriptionService(subscriptionRepo, userRepo);
  const paymentService = new PaymentService(
    subscriptionRepo,
    userRepo,
    invoiceRepo,
    paymentProcessor
  );

  // Observers registrados en el PaymentService (Subject)
  const metricsObserver = new MetricsServiceObserver();
  paymentService.subscribe(new InvoiceNotificationObserver(invoiceRepo, userRepo));
  paymentService.subscribe(metricsObserver);
  paymentService.subscribe(new AccessControlObserver(userRepo));

  // Controladores MVC
  const userController = new UserController(userService);
  const subscriptionController = new SubscriptionController(subscriptionService, paymentService);

  return { userController, subscriptionController, metricsObserver };
}

// ═══════════════════════════════════════════════
//   PRUEBA DE CONCEPTO — Flujo completo
// ═══════════════════════════════════════════════

async function runDemo() {
  const { userController, subscriptionController, metricsObserver } = bootstrap();

  // ─────────────────────────────────────────────
  // 1. Mostrar planes disponibles
  // ─────────────────────────────────────────────
  ConsoleView.header("Catálogo de Planes");
  ConsoleView.showAvailablePlans(PlanFactory.getAvailablePlans());

  // ─────────────────────────────────────────────
  // 2. Registro de usuarios
  // ─────────────────────────────────────────────
  ConsoleView.header("Historia 1: Registro de Usuarios");

  ConsoleView.section("Registrando usuario Ana García (prefiere Email)");
  const anaResult = userController.register(
    "Ana García",
    "ana.garcia@email.com",
    "+54 351 123-4567",
    "email"
  );
  if (anaResult.success && anaResult.user) {
    ConsoleView.success("Usuario creado exitosamente.");
    ConsoleView.showUser(anaResult.user);
  }

  ConsoleView.section("Registrando usuario Carlos Méndez (prefiere SMS)");
  const carlosResult = userController.register(
    "Carlos Méndez",
    "carlos.mendez@email.com",
    "+54 351 987-6543",
    "sms"
  );
  if (carlosResult.success && carlosResult.user) {
    ConsoleView.success("Usuario creado exitosamente.");
    ConsoleView.showUser(carlosResult.user);
  }

  ConsoleView.section("Intentando registrar email duplicado (debe fallar)");
  const dupeResult = userController.register(
    "Ana Duplicada",
    "ana.garcia@email.com",
    "+54 000 000-0000",
    "push"
  );
  if (!dupeResult.success) {
    ConsoleView.error(dupeResult.error!);
  }

  // ─────────────────────────────────────────────
  // 3. Suscripción a planes (Factory Method en acción)
  // ─────────────────────────────────────────────
  ConsoleView.header("Historia 2: Suscripción a Planes");

  const anaId = anaResult.user!.id;
  const carlosId = carlosResult.user!.id;

  ConsoleView.section("Ana se suscribe al Plan Premium");
  const anaSubResult = subscriptionController.subscribeToPlan(anaId, "premium");
  if (anaSubResult.success && anaSubResult.subscription) {
    ConsoleView.success("Suscripción creada (pendiente de pago).");
    ConsoleView.showSubscription(anaSubResult.subscription);
    ConsoleView.showPlan(anaSubResult.subscription.plan);
  }

  ConsoleView.section("Carlos se suscribe al Plan Básico");
  const carlosSubResult = subscriptionController.subscribeToPlan(carlosId, "basic");
  if (carlosSubResult.success && carlosSubResult.subscription) {
    ConsoleView.success("Suscripción creada (pendiente de pago).");
    ConsoleView.showSubscription(carlosSubResult.subscription);
  }

  // ─────────────────────────────────────────────
  // 4. PROCESAMIENTO DE PAGO — Observer en acción
  // ─────────────────────────────────────────────
  ConsoleView.header("Historia 3: Procesamiento de Pago (Observer Chain)");

  ConsoleView.section("Procesando pago de Ana García → Plan Premium");
  const anaPayResult = subscriptionController.processPayment(
    anaId,
    anaSubResult.subscription!.id
  );
  if (anaPayResult.success && anaPayResult.invoice) {
    ConsoleView.success("Pago procesado. Observers notificados en cadena:");
    ConsoleView.showInvoice(anaPayResult.invoice);
  } else {
    ConsoleView.error(anaPayResult.error!);
  }

  ConsoleView.section("Procesando pago de Carlos Méndez → Plan Básico");
  const carlosPayResult = subscriptionController.processPayment(
    carlosId,
    carlosSubResult.subscription!.id
  );
  if (carlosPayResult.success && carlosPayResult.invoice) {
    ConsoleView.success("Pago procesado. Observers notificados en cadena:");
    ConsoleView.showInvoice(carlosPayResult.invoice);
  } else {
    ConsoleView.error(carlosPayResult.error!);
  }

  // ─────────────────────────────────────────────
  // 5. Estado final del sistema
  // ─────────────────────────────────────────────
  ConsoleView.header("Estado Final del Sistema");

  ConsoleView.section("Usuarios registrados");
  const allUsers = userController.listUsers();
  allUsers.forEach((u) => ConsoleView.showUser(u));

  ConsoleView.section("Métricas de ingresos (MetricsServiceObserver)");
  const stats = metricsObserver.getStats();
  ConsoleView.info(`Total de transacciones: ${stats.totalTransactions}`);
  ConsoleView.info(`Ingresos totales:       $${stats.totalRevenue.toFixed(2)}`);

  ConsoleView.section("Verificando singleton de DB (misma instancia)");
  const db1 = DatabaseConnection.getInstance();
  const db2 = DatabaseConnection.getInstance();
  ConsoleView.info(
    `db1 === db2: ${db1 === db2 ? "✅ MISMO objeto (Singleton correcto)" : "❌ Instancias distintas"}`
  );
  ConsoleView.info(`Usuarios en DB: ${db1.users.size}`);
  ConsoleView.info(`Suscripciones en DB: ${db1.subscriptions.size}`);
  ConsoleView.info(`Facturas en DB: ${db1.invoices.size}`);

  ConsoleView.header("wasaaaaa");
}

runDemo().catch(console.error);
