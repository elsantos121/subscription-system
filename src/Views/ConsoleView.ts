import { User } from "../Models/User";
import { Subscription } from "../Models/Subscription";
import { Invoice } from "../Models/Invoice";
import { Plan } from "../Models/Plan";

// ============================================================
// VISTA — CLI Console View (MVC View Layer)
// SOLID-S: Solo responsable de la presentación en consola
// ============================================================

export class ConsoleView {
  private static line(char = "─", len = 60): string {
    return char.repeat(len);
  }

  static header(title: string): void {
    console.log("\n" + this.line("═"));
    console.log(`  ${title.toUpperCase()}`);
    console.log(this.line("═"));
  }

  static section(title: string): void {
    console.log(`\n${this.line("─", 50)}`);
    console.log(`  ▶ ${title}`);
    console.log(this.line("─", 50));
  }

  static success(msg: string): void {
    console.log(`  ✅ ${msg}`);
  }

  static error(msg: string): void {
    console.log(`  ❌ ERROR: ${msg}`);
  }

  static info(msg: string): void {
    console.log(`  ℹ  ${msg}`);
  }

  static showUser(user: User): void {
    console.log(`  👤 Usuario:`);
    console.log(`     ID:           ${user.id}`);
    console.log(`     Nombre:       ${user.name}`);
    console.log(`     Email:        ${user.email}`);
    console.log(`     Teléfono:     ${user.phone}`);
    console.log(`     Notificación: ${user.notificationPreference.toUpperCase()}`);
    console.log(`     Premium:      ${user.isPremium ? "✅ Sí" : "❌ No"}`);
  }

  static showPlan(plan: Plan): void {
    console.log(`  📦 Plan:`);
    console.log(`     ${plan.getDescription()}`);
    console.log(`     Características: ${plan.features.join(", ")}`);
  }

  static showSubscription(sub: Subscription): void {
    console.log(`  📋 Suscripción:`);
    console.log(`     ID:       ${sub.id}`);
    console.log(`     Plan:     ${sub.plan.name}`);
    console.log(`     Estado:   ${sub.status.toUpperCase()}`);
    console.log(`     Inicio:   ${sub.startDate.toLocaleDateString()}`);
    console.log(`     Renovación: ${sub.renewalDate.toLocaleDateString()}`);
  }

  static showInvoice(invoice: Invoice): void {
    console.log(`  🧾 Factura:`);
    console.log(`     ID:        ${invoice.id}`);
    console.log(`     Subtotal:  $${invoice.amount.toFixed(2)}`);
    console.log(`     IVA (21%): $${invoice.tax.toFixed(2)}`);
    console.log(`     TOTAL:     $${invoice.total.toFixed(2)}`);
    console.log(`     Estado:    ${invoice.status.toUpperCase()}`);
    console.log(`     Emitida:   ${invoice.issuedAt.toLocaleString()}`);
  }

  static showAvailablePlans(plans: Plan[]): void {
    console.log(`  📊 Planes disponibles:`);
    plans.forEach((p, i) => {
      const price = p.priceMonthly === 0 ? "GRATIS" : `$${p.priceMonthly}/mes`;
      console.log(`     ${i + 1}. ${p.name.padEnd(18)} ${price}`);
    });
  }

  static separator(): void {
    console.log("");
  }
}
