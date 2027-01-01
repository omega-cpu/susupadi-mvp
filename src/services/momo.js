/**
 * MTN MoMo client — STUB.
 *
 * Implements the sandbox behaviour (collect / disburse) without credentials.
 * Both methods return the same shape the live API returns:
 *   { status: 'success', reference, amount, phone }
 *
 * To go live: replace the bodies with the MTN MoMo Open API calls
 * (https://momodeveloper.mtn.com — Collections & Disbursements products,
 * basic auth + OAuth token, sandbox subscription key) and keep the interface.
 */

let seq = 0;
const nextRef = (prefix) => `${prefix}-${String(++seq).padStart(6, '0')}`;

export function createMoMoClient({ log = console } = {}) {
  return {
    name: 'stub-momo',

    /** Recurring / one-off debit from a customer wallet (Request-to-Pay). */
    async collect({ phone, amount, reference }) {
      const ref = nextRef('MOMO');
      log.info(`[MoMo collect] ${phone} pays GH¢${amount} (${reference}) → ${ref} ✔`);
      return { status: 'success', reference: ref, amount, phone };
    },

    /** Payout to a customer wallet (disbursement). */
    async disburse({ phone, amount, reference }) {
      const ref = nextRef('DISB');
      log.info(`[MoMo disburse] ${phone} receives GH¢${amount} (${reference}) → ${ref} ✔`);
      return { status: 'success', reference: ref, amount, phone };
    },
  };
}
