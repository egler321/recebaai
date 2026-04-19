export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      customers: {
        Row: {
      id: string;
      tenant_id: string;
      phone_e164: string;
      display_name: string | null;
      opt_in_marketing: boolean;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      phone_e164: string;
      display_name?: string | null | undefined;
      opt_in_marketing?: boolean | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      phone_e164?: string | null;
      display_name?: string | null;
      opt_in_marketing?: boolean | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      events: {
        Row: {
      id: string;
      tenant_id: string;
      type: string;
      payload: Json;
      dedupe_key: string | null;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      type: string;
      payload?: Json | undefined;
      dedupe_key?: string | null | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      type?: string | null;
      payload?: Json | null;
      dedupe_key?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      fiscal_catalog_items: {
        Row: {
      id: string;
      tenant_id: string;
      sku: string;
      description: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      sku: string;
      description: string;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      sku?: string | null;
      description?: string | null;
        };
        Relationships: [];
      };
      fiscal_document_files: {
        Row: {
      id: string;
      fiscal_document_id: string;
      file_type: string;
      storage_path: string;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      fiscal_document_id: string;
      file_type: string;
      storage_path: string;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      fiscal_document_id?: string | null;
      file_type?: string | null;
      storage_path?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      fiscal_documents: {
        Row: {
      id: string;
      tenant_id: string;
      quote_id: string | null;
      external_document_id: string | null;
      status: string;
      payload: Json;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      quote_id?: string | null | undefined;
      external_document_id?: string | null | undefined;
      status?: string | undefined;
      payload?: Json | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      quote_id?: string | null;
      external_document_id?: string | null;
      status?: string | null;
      payload?: Json | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      fiscal_events: {
        Row: {
      id: string;
      tenant_id: string;
      provider: string;
      event_type: string;
      payload: Json;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      provider?: string | undefined;
      event_type: string;
      payload?: Json | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      provider?: string | null;
      event_type?: string | null;
      payload?: Json | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      fiscal_profiles: {
        Row: {
      id: string;
      tenant_id: string;
      legal_name: string;
      tax_id: string | null;
      environment: string;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      legal_name: string;
      tax_id?: string | null | undefined;
      environment?: string | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      legal_name?: string | null;
      tax_id?: string | null;
      environment?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      flow_steps: {
        Row: {
      id: string;
      flow_id: string;
      step_order: number;
      step_type: string;
      payload: Json;
        };
        Insert: {
      id?: string | undefined;
      flow_id: string;
      step_order: number;
      step_type: string;
      payload?: Json | undefined;
        };
        Update: {
      id?: string | null;
      flow_id?: string | null;
      step_order?: number | null;
      step_type?: string | null;
      payload?: Json | null;
        };
        Relationships: [];
      };
      flows: {
        Row: {
      id: string;
      tenant_id: string;
      name: string;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      name: string;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      name?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      integrations: {
        Row: {
      tenant_id: string;
      evolution_base_url: string | null;
      evolution_api_key: string | null;
      evolution_instance_name: string | null;
      evolution_webhook_secret: string | null;
      meta_access_token: string | null;
      meta_phone_number_id: string | null;
      updated_at: string;
        };
        Insert: {
      tenant_id: string;
      evolution_base_url?: string | null | undefined;
      evolution_api_key?: string | null | undefined;
      evolution_instance_name?: string | null | undefined;
      evolution_webhook_secret?: string | null | undefined;
      meta_access_token?: string | null | undefined;
      meta_phone_number_id?: string | null | undefined;
      updated_at?: string | undefined;
        };
        Update: {
      tenant_id?: string | null;
      evolution_base_url?: string | null;
      evolution_api_key?: string | null;
      evolution_instance_name?: string | null;
      evolution_webhook_secret?: string | null;
      meta_access_token?: string | null;
      meta_phone_number_id?: string | null;
      updated_at?: string | null;
        };
        Relationships: [];
      };
      memberships: {
        Row: {
      id: string;
      tenant_id: string;
      user_id: string;
      role: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      user_id: string;
      role?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      user_id?: string | null;
      role?: string | null;
        };
        Relationships: [];
      };
      message_templates: {
        Row: {
      id: string;
      tenant_id: string;
      key: string;
      body: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      key: string;
      body: string;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      key?: string | null;
      body?: string | null;
        };
        Relationships: [];
      };
      payment_intents: {
        Row: {
      id: string;
      tenant_id: string;
      quote_id: string | null;
      status: string;
      amount_cents: number;
      currency: string;
      idempotency_key: string;
      provider: string;
      provider_payment_id: string | null;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      quote_id?: string | null | undefined;
      status?: string | undefined;
      amount_cents: number;
      currency?: string | undefined;
      idempotency_key: string;
      provider?: string | undefined;
      provider_payment_id?: string | null | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      quote_id?: string | null;
      status?: string | null;
      amount_cents?: number | null;
      currency?: string | null;
      idempotency_key?: string | null;
      provider?: string | null;
      provider_payment_id?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      processed_webhooks: {
        Row: {
      tenant_id: string;
      source: string;
      external_id: string;
      created_at: string;
        };
        Insert: {
      tenant_id: string;
      source: string;
      external_id: string;
      created_at?: string | undefined;
        };
        Update: {
      tenant_id?: string | null;
      source?: string | null;
      external_id?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      quotes: {
        Row: {
      id: string;
      tenant_id: string;
      customer_id: string;
      status: string;
      amount_cents: number;
      currency: string;
      expires_at: string | null;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      customer_id: string;
      status?: string | undefined;
      amount_cents: number;
      currency?: string | undefined;
      expires_at?: string | null | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      customer_id?: string | null;
      status?: string | null;
      amount_cents?: number | null;
      currency?: string | null;
      expires_at?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      scheduled_actions: {
        Row: {
      id: string;
      tenant_id: string;
      type: string;
      payload: Json;
      run_at: string;
      status: string;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      tenant_id: string;
      type: string;
      payload?: Json | undefined;
      run_at: string;
      status?: string | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      tenant_id?: string | null;
      type?: string | null;
      payload?: Json | null;
      run_at?: string | null;
      status?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
      tenants: {
        Row: {
      id: string;
      name: string;
      messaging_provider: string;
      created_at: string;
        };
        Insert: {
      id?: string | undefined;
      name: string;
      messaging_provider?: string | undefined;
      created_at?: string | undefined;
        };
        Update: {
      id?: string | null;
      name?: string | null;
      messaging_provider?: string | null;
      created_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
