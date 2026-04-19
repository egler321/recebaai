import { randomUUID } from "node:crypto";
import type { PaymentIntentId } from "@recebeai/domain";
import type {
  CreatePixChargeInput,
  PaymentPort,
  PixChargeResult,
} from "@recebeai/application";

export class StubPaymentPort implements PaymentPort {
  async createPixCharge(input: CreatePixChargeInput): Promise<PixChargeResult> {
    const providerPaymentId = `stub_${randomUUID()}`;
    return {
      paymentIntentId: randomUUID() as PaymentIntentId,
      providerPaymentId,
      copyPaste: `00020126580014br.gov.bcb.pix0136${providerPaymentId}52040000530398654041.005802BR5913RECEBEAI6009SAO PAULO62070503***6304ABCD`,
      qrCodeBase64: undefined,
    };
  }
}
