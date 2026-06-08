// ============================================================
// PATRÓN FACTORY METHOD — Sistema de Notificaciones
// SOLID-O: Nuevo canal (WhatsApp) = nueva clase, sin modificar
// SOLID-I: INotifier es una interfaz específica y pequeña
// ============================================================

export interface INotifier {
  send(to: string, subject: string, body: string): void;
}

// --- Implementaciones concretas ---

export class EmailNotifier implements INotifier {
  send(to: string, subject: string, body: string): void {
    console.log(`  [EMAIL] → ${to}`);
    console.log(`    Asunto: ${subject}`);
    console.log(`    Cuerpo: ${body}`);
  }
}

export class SmsNotifier implements INotifier {
  send(to: string, subject: string, body: string): void {
    console.log(`  [SMS] → ${to}`);
    console.log(`    Mensaje: ${subject} - ${body}`);
  }
}

export class PushNotifier implements INotifier {
  send(to: string, subject: string, body: string): void {
    console.log(`  [PUSH] → Dispositivo de ${to}`);
    console.log(`    Título: ${subject}`);
    console.log(`    Notificación: ${body}`);
  }
}

// --- Factory ---

export type NotificationChannel = "email" | "sms" | "push";

export class NotificationFactory {
  static create(channel: NotificationChannel): INotifier {
    switch (channel) {
      case "email":
        return new EmailNotifier();
      case "sms":
        return new SmsNotifier();
      case "push":
        return new PushNotifier();
      default:
        // TypeScript exhaust check — garantiza cobertura total
        const _exhaustive: never = channel;
        throw new Error(`Canal de notificación desconocido: ${_exhaustive}`);
    }
  }
}
