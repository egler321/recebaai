import type { CustomerId, QuoteId, TenantId } from "@recebeai/domain";
import type { FiscalPort } from "@recebeai/application";
import { randomUUID } from "node:crypto";

export class SandboxFiscalPort implements FiscalPort {
  async emitDocument(input: {
    tenantId: TenantId;
    quoteId: QuoteId;
    customerId: CustomerId;
  }): Promise<{ externalDocumentId: string; status: string }> {
    return {
      externalDocumentId: `sandbox_nf_${randomUUID()}`,
      status: "processing",
    };
  }
}
