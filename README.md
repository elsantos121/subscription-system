
## Sistema de Gestión de Suscripciones y Facturación Premium

**Lenguaje:** TypeScript | **Arquitectura:** SOLID + Design Patterns

---

## Ejecución

```bash
# Con ts-node instalado globalmente:
ts-node src/main.ts
```

---

## Estructura del Proyecto

```
src/
├── Config/
│   ├── AppConfig.ts          # Singleton — configuración global
│   └── DatabaseConnection.ts # Singleton — BD en memoria
├── Models/
│   ├── User.ts               # Entidad pura
│   ├── Plan.ts               # Base abstracta + FreePlan, BasicPlan, PremiumPlan, EnterprisePlan
│   ├── Subscription.ts       # Entidad pura
│   └── Invoice.ts            # Entidad pura
├── Repositories/
│   ├── IRepositories.ts      # Interfaces: IUserRepository, ISubscriptionRepository, IInvoiceRepository
│   └── Repositories.ts       # Implementaciones concretas (usan Singleton DB)
├── Factories/
│   ├── NotificationFactory.ts # Factory Method — Email, SMS, Push
│   └── PlanFactory.ts         # Factory Method — Free, Basic, Premium, Enterprise
├── Observers/
│   └── PaymentObservers.ts   # IPaymentObserver + 3 observers concretos
├── Services/
│   └── Services.ts           # UserService, SubscriptionService, PaymentService (Subject)
├── Controllers/
│   └── Controllers.ts        # UserController, SubscriptionController (MVC)
├── Views/
│   └── ConsoleView.ts        # CLI View (MVC)
├── utils/
│   └── uuid.ts               # Generador UUID sin dependencias externas
└── main.ts                   # IoC container + demo completo
```

---

## Patrones Implementados

### 1. Singleton (Creacional)
- `AppConfig` → configuración global (moneda, IVA, versión)
- `DatabaseConnection` → base de datos en memoria (Maps de entidades)
- **Verificación en demo:** `db1 === db2` retorna `true`

### 2. Factory Method (Creacional)
- `NotificationFactory.create("email"|"sms"|"push")` → instancia el notificador correcto
- `PlanFactory.create("free"|"basic"|"premium"|"enterprise")` → instancia el plan
- El cliente no conoce las clases concretas

### 3. Repository Pattern (Estructural)
- Interfaces en `IRepositories.ts`: `IUserRepository`, `ISubscriptionRepository`, `IInvoiceRepository`
- Implementaciones en `Repositories.ts` interactúan con el Singleton
- Servicios y controladores solo ven las interfaces (SOLID-D)

### 4. Observer (Comportamiento)
- `PaymentService` actúa como **Subject**
- Observers registrados:
  - `InvoiceNotificationObserver` → guarda factura y envía notificación (usa Factory)
  - `MetricsServiceObserver` → acumula ingresos y conteo de transacciones
  - `AccessControlObserver` → activa `isPremium = true` en el usuario
- Agregar un nuevo observer = crear clase + `paymentService.subscribe(...)` (SOLID-O)

### 5. MVC
- **Model:** `User`, `Plan`, `Subscription`, `Invoice` — datos puros
- **View:** `ConsoleView` — presentación en consola
- **Controller:** `UserController`, `SubscriptionController` — coordinación de flujo

---

## ⚖️ Cumplimiento SOLID

| Principio | Implementación |
|-----------|----------------|
| **S** — Single Responsibility | Cada clase tiene una responsabilidad única: modelos = datos, repos = acceso a BD, servicios = lógica, controllers = flujo, views = presentación |
| **O** — Open/Closed | Nuevo plan → nueva clase que extiende `Plan`. Nuevo notificador → nueva clase que implementa `INotifier`. Sin modificar código existente |
| **L** — Liskov Substitution | `FreePlan`, `BasicPlan`, `PremiumPlan`, `EnterprisePlan` son intercambiables donde se espera `Plan` |
| **I** — Interface Segregation | `IUserRepository`, `ISubscriptionRepository`, `IInvoiceRepository`, `INotifier`, `IPaymentProcessor`, `IPaymentObserver` — interfaces pequeñas y específicas |
| **D** — Dependency Inversion | Controllers y Services reciben repositorios e interfaces por constructor. `PaymentService` depende de `IPaymentProcessor`, no de `CreditCardProcessor` |

---
por si algien lee tengo sueño mañana lo sigo
---


## Flujo de Pago (Observer Chain)

```
SubscriptionController.processPayment()
  └── PaymentService.processPayment()
        ├── IPaymentProcessor.process()          ← CreditCard / PayPal
        └── notify() → forEach observer:
              ├── InvoiceNotificationObserver     → guarda factura + envía por Factory
              ├── MetricsServiceObserver          → acumula ingresos
              └── AccessControlObserver           → activa acceso premium
```
