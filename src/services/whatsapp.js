/**
 * WhatsApp Business Platform (BSP) client — STUB.
 *
 * Logs outbound messages instead of sending them. To go live, wire a real BSP
 * (360dialog, Twilio, or Meta's Cloud API) behind the same two methods:
 *   { status: 'sent', to, text }
 */

export function createWhatsAppClient({ log = console } = {}) {
  return {
    name: 'stub-whatsapp',

    async sendText({ to, text }) {
      log.info(`[WhatsApp → ${to}] ${text}`);
      return { status: 'sent', to, text };
    },

    async sendBroadcast({ to = [], text }) {
      for (const phone of to) await this.sendText({ to: phone, text });
      return { status: 'sent', count: to.length };
    },
  };
}
