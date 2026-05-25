export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      activity_reports: {
        Row: {
          category: string;
          created_at: string;
          description: string;
          id: string;
          reporter_email: string | null;
          reporter_id: string | null;
          reporter_name: string | null;
          reporter_phone: string | null;
          severity: string;
          status: string;
        };
        Insert: {
          category: string;
          created_at?: string;
          description: string;
          id?: string;
          reporter_email?: string | null;
          reporter_id?: string | null;
          reporter_name?: string | null;
          reporter_phone?: string | null;
          severity?: string;
          status?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string;
          id?: string;
          reporter_email?: string | null;
          reporter_id?: string | null;
          reporter_name?: string | null;
          reporter_phone?: string | null;
          severity?: string;
          status?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          entity: string;
          entity_id: string | null;
          id: string;
          metadata: Json | null;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          entity: string;
          entity_id?: string | null;
          id?: string;
          metadata?: Json | null;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          entity?: string;
          entity_id?: string | null;
          id?: string;
          metadata?: Json | null;
        };
        Relationships: [];
      };
      collections: {
        Row: {
          amount: number;
          channel: Database["public"]["Enums"]["collection_channel"];
          created_at: string;
          customer_name: string | null;
          customer_phone: string | null;
          description: string | null;
          fee: number;
          id: string;
          merchant_id: string | null;
          outlet_id: string | null;
          owner_id: string;
          reference: string;
          status: Database["public"]["Enums"]["collection_status"];
        };
        Insert: {
          amount: number;
          channel: Database["public"]["Enums"]["collection_channel"];
          created_at?: string;
          customer_name?: string | null;
          customer_phone?: string | null;
          description?: string | null;
          fee?: number;
          id?: string;
          merchant_id?: string | null;
          outlet_id?: string | null;
          owner_id: string;
          reference: string;
          status?: Database["public"]["Enums"]["collection_status"];
        };
        Update: {
          amount?: number;
          channel?: Database["public"]["Enums"]["collection_channel"];
          created_at?: string;
          customer_name?: string | null;
          customer_phone?: string | null;
          description?: string | null;
          fee?: number;
          id?: string;
          merchant_id?: string | null;
          outlet_id?: string | null;
          owner_id?: string;
          reference?: string;
          status?: Database["public"]["Enums"]["collection_status"];
        };
        Relationships: [
          {
            foreignKeyName: "collections_merchant_id_fkey";
            columns: ["merchant_id"];
            isOneToOne: false;
            referencedRelation: "merchants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collections_outlet_id_fkey";
            columns: ["outlet_id"];
            isOneToOne: false;
            referencedRelation: "outlets";
            referencedColumns: ["id"];
          },
        ];
      };
      financing_requests: {
        Row: {
          amount: number;
          asset_description: string | null;
          created_at: string;
          id: string;
          margin_percent: number;
          merchant_id: string | null;
          owner_id: string;
          product: Database["public"]["Enums"]["financing_product"];
          purpose: string | null;
          status: Database["public"]["Enums"]["financing_status"];
          supplier_name: string | null;
          tenor_months: number;
          updated_at: string;
        };
        Insert: {
          amount: number;
          asset_description?: string | null;
          created_at?: string;
          id?: string;
          margin_percent?: number;
          merchant_id?: string | null;
          owner_id: string;
          product: Database["public"]["Enums"]["financing_product"];
          purpose?: string | null;
          status?: Database["public"]["Enums"]["financing_status"];
          supplier_name?: string | null;
          tenor_months: number;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          asset_description?: string | null;
          created_at?: string;
          id?: string;
          margin_percent?: number;
          merchant_id?: string | null;
          owner_id?: string;
          product?: Database["public"]["Enums"]["financing_product"];
          purpose?: string | null;
          status?: Database["public"]["Enums"]["financing_status"];
          supplier_name?: string | null;
          tenor_months?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "financing_requests_merchant_id_fkey";
            columns: ["merchant_id"];
            isOneToOne: false;
            referencedRelation: "merchants";
            referencedColumns: ["id"];
          },
        ];
      };
      invoice_items: {
        Row: {
          amount: number;
          description: string;
          id: string;
          invoice_id: string;
          quantity: number;
          unit_price: number;
        };
        Insert: {
          amount?: number;
          description: string;
          id?: string;
          invoice_id: string;
          quantity?: number;
          unit_price?: number;
        };
        Update: {
          amount?: number;
          description?: string;
          id?: string;
          invoice_id?: string;
          quantity?: number;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey";
            columns: ["invoice_id"];
            isOneToOne: false;
            referencedRelation: "invoices";
            referencedColumns: ["id"];
          },
        ];
      };
      invoices: {
        Row: {
          created_at: string;
          customer_email: string | null;
          customer_name: string;
          customer_phone: string | null;
          due_date: string | null;
          id: string;
          invoice_number: string;
          issue_date: string;
          merchant_id: string | null;
          notes: string | null;
          owner_id: string;
          share_token: string;
          status: Database["public"]["Enums"]["invoice_status"];
          subtotal: number;
          tax: number;
          total: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          customer_email?: string | null;
          customer_name: string;
          customer_phone?: string | null;
          due_date?: string | null;
          id?: string;
          invoice_number: string;
          issue_date?: string;
          merchant_id?: string | null;
          notes?: string | null;
          owner_id: string;
          share_token?: string;
          status?: Database["public"]["Enums"]["invoice_status"];
          subtotal?: number;
          tax?: number;
          total?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          customer_email?: string | null;
          customer_name?: string;
          customer_phone?: string | null;
          due_date?: string | null;
          id?: string;
          invoice_number?: string;
          issue_date?: string;
          merchant_id?: string | null;
          notes?: string | null;
          owner_id?: string;
          share_token?: string;
          status?: Database["public"]["Enums"]["invoice_status"];
          subtotal?: number;
          tax?: number;
          total?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invoices_merchant_id_fkey";
            columns: ["merchant_id"];
            isOneToOne: false;
            referencedRelation: "merchants";
            referencedColumns: ["id"];
          },
        ];
      };
      merchant_budgets: {
        Row: {
          id: string;
          merchant_id: string;
          owner_id: string;
          category: string;
          budget_amount: number;
          period: string;
          period_start: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          merchant_id: string;
          owner_id: string;
          category?: string;
          budget_amount?: number;
          period?: string;
          period_start?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          merchant_id?: string;
          owner_id?: string;
          category?: string;
          budget_amount?: number;
          period?: string;
          period_start?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "merchant_budgets_merchant_id_fkey";
            columns: ["merchant_id"];
            isOneToOne: false;
            referencedRelation: "merchants";
            referencedColumns: ["id"];
          },
        ];
      };
      merchants: {
        Row: {
          business_name: string;
          category: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          created_at: string;
          id: string;
          kyc_status: Database["public"]["Enums"]["kyc_status"];
          owner_id: string;
          rc_number: string | null;
          risk_score: number;
          updated_at: string;
        };
        Insert: {
          business_name: string;
          category?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          id?: string;
          kyc_status?: Database["public"]["Enums"]["kyc_status"];
          owner_id: string;
          rc_number?: string | null;
          risk_score?: number;
          updated_at?: string;
        };
        Update: {
          business_name?: string;
          category?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          id?: string;
          kyc_status?: Database["public"]["Enums"]["kyc_status"];
          owner_id?: string;
          rc_number?: string | null;
          risk_score?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      outlets: {
        Row: {
          address: string | null;
          city: string | null;
          created_at: string;
          id: string;
          merchant_id: string;
          name: string;
          state: string | null;
        };
        Insert: {
          address?: string | null;
          city?: string | null;
          created_at?: string;
          id?: string;
          merchant_id: string;
          name: string;
          state?: string | null;
        };
        Update: {
          address?: string | null;
          city?: string | null;
          created_at?: string;
          id?: string;
          merchant_id?: string;
          name?: string;
          state?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "outlets_merchant_id_fkey";
            columns: ["merchant_id"];
            isOneToOne: false;
            referencedRelation: "merchants";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          active: boolean;
          created_at: string;
          description: string | null;
          id: string;
          image_url: string | null;
          merchant_id: string;
          name: string;
          owner_id: string;
          price: number;
          sku: string | null;
          stock: number;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          created_at?: string;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          merchant_id: string;
          name: string;
          owner_id: string;
          price?: number;
          sku?: string | null;
          stock?: number;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          merchant_id?: string;
          name?: string;
          owner_id?: string;
          price?: number;
          sku?: string | null;
          stock?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_merchant_id_fkey";
            columns: ["merchant_id"];
            isOneToOne: false;
            referencedRelation: "merchants";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          business_name: string | null;
          created_at: string;
          full_name: string | null;
          id: string;
          phone: string | null;
          updated_at: string;
        };
        Insert: {
          business_name?: string | null;
          created_at?: string;
          full_name?: string | null;
          id: string;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          business_name?: string | null;
          created_at?: string;
          full_name?: string | null;
          id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      repayment_schedule: {
        Row: {
          amount: number;
          due_date: string;
          financing_id: string;
          id: string;
          installment_no: number;
          paid: boolean;
          paid_at: string | null;
        };
        Insert: {
          amount: number;
          due_date: string;
          financing_id: string;
          id?: string;
          installment_no: number;
          paid?: boolean;
          paid_at?: string | null;
        };
        Update: {
          amount?: number;
          due_date?: string;
          financing_id?: string;
          id?: string;
          installment_no?: number;
          paid?: boolean;
          paid_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "repayment_schedule_financing_id_fkey";
            columns: ["financing_id"];
            isOneToOne: false;
            referencedRelation: "financing_requests";
            referencedColumns: ["id"];
          },
        ];
      };
      stock_movements: {
        Row: {
          created_at: string;
          delta: number;
          id: string;
          note: string | null;
          owner_id: string;
          product_id: string;
          reason: string;
        };
        Insert: {
          created_at?: string;
          delta: number;
          id?: string;
          note?: string | null;
          owner_id: string;
          product_id: string;
          reason: string;
        };
        Update: {
          created_at?: string;
          delta?: number;
          id?: string;
          note?: string | null;
          owner_id?: string;
          product_id?: string;
          reason?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      stores: {
        Row: {
          about: string | null;
          address: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          created_at: string;
          hero_image: string | null;
          id: string;
          merchant_id: string;
          name: string;
          owner_id: string;
          published: boolean;
          slug: string;
          tagline: string | null;
          template: string;
          theme_color: string;
          updated_at: string;
          whatsapp: string | null;
        };
        Insert: {
          about?: string | null;
          address?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          hero_image?: string | null;
          id?: string;
          merchant_id: string;
          name: string;
          owner_id: string;
          published?: boolean;
          slug: string;
          tagline?: string | null;
          template?: string;
          theme_color?: string;
          updated_at?: string;
          whatsapp?: string | null;
        };
        Update: {
          about?: string | null;
          address?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          hero_image?: string | null;
          id?: string;
          merchant_id?: string;
          name?: string;
          owner_id?: string;
          published?: boolean;
          slug?: string;
          tagline?: string | null;
          template?: string;
          theme_color?: string;
          updated_at?: string;
          whatsapp?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "stores_merchant_id_fkey";
            columns: ["merchant_id"];
            isOneToOne: true;
            referencedRelation: "merchants";
            referencedColumns: ["id"];
          },
        ];
      };
      tawfir_contributions: {
        Row: {
          amount: number;
          created_at: string;
          goal_id: string;
          id: string;
          note: string | null;
          owner_id: string;
          source: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          goal_id: string;
          id?: string;
          note?: string | null;
          owner_id: string;
          source?: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          goal_id?: string;
          id?: string;
          note?: string | null;
          owner_id?: string;
          source?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tawfir_contributions_goal_id_fkey";
            columns: ["goal_id"];
            isOneToOne: false;
            referencedRelation: "tawfir_goals";
            referencedColumns: ["id"];
          },
        ];
      };
      tawfir_goals: {
        Row: {
          created_at: string;
          current_amount: number;
          id: string;
          name: string;
          owner_id: string;
          status: Database["public"]["Enums"]["tawfir_status"];
          sweep_percent: number;
          target_amount: number;
          target_date: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          current_amount?: number;
          id?: string;
          name: string;
          owner_id: string;
          status?: Database["public"]["Enums"]["tawfir_status"];
          sweep_percent?: number;
          target_amount: number;
          target_date?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          current_amount?: number;
          id?: string;
          name?: string;
          owner_id?: string;
          status?: Database["public"]["Enums"]["tawfir_status"];
          sweep_percent?: number;
          target_amount?: number;
          target_date?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      tawfir_group_contributions: {
        Row: {
          amount: number;
          created_at: string;
          cycle: number;
          group_id: string;
          id: string;
          member_id: string;
          paid: boolean;
          paid_at: string | null;
        };
        Insert: {
          amount: number;
          created_at?: string;
          cycle: number;
          group_id: string;
          id?: string;
          member_id: string;
          paid?: boolean;
          paid_at?: string | null;
        };
        Update: {
          amount?: number;
          created_at?: string;
          cycle?: number;
          group_id?: string;
          id?: string;
          member_id?: string;
          paid?: boolean;
          paid_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tawfir_group_contributions_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "tawfir_groups";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tawfir_group_contributions_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "tawfir_group_members";
            referencedColumns: ["id"];
          },
        ];
      };
      tawfir_group_members: {
        Row: {
          display_name: string;
          group_id: string;
          id: string;
          joined_at: string;
          payout_at: string | null;
          payout_received: boolean;
          position: number;
          user_id: string;
        };
        Insert: {
          display_name: string;
          group_id: string;
          id?: string;
          joined_at?: string;
          payout_at?: string | null;
          payout_received?: boolean;
          position: number;
          user_id: string;
        };
        Update: {
          display_name?: string;
          group_id?: string;
          id?: string;
          joined_at?: string;
          payout_at?: string | null;
          payout_received?: boolean;
          position?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tawfir_group_members_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "tawfir_groups";
            referencedColumns: ["id"];
          },
        ];
      };
      tawfir_groups: {
        Row: {
          admin_id: string;
          contribution_amount: number;
          created_at: string;
          current_cycle: number;
          description: string | null;
          frequency: Database["public"]["Enums"]["tawfir_frequency"];
          id: string;
          invite_code: string;
          member_capacity: number;
          name: string;
          status: Database["public"]["Enums"]["tawfir_status"];
          updated_at: string;
        };
        Insert: {
          admin_id: string;
          contribution_amount: number;
          created_at?: string;
          current_cycle?: number;
          description?: string | null;
          frequency?: Database["public"]["Enums"]["tawfir_frequency"];
          id?: string;
          invite_code?: string;
          member_capacity?: number;
          name: string;
          status?: Database["public"]["Enums"]["tawfir_status"];
          updated_at?: string;
        };
        Update: {
          admin_id?: string;
          contribution_amount?: number;
          created_at?: string;
          current_cycle?: number;
          description?: string | null;
          frequency?: Database["public"]["Enums"]["tawfir_frequency"];
          id?: string;
          invite_code?: string;
          member_capacity?: number;
          name?: string;
          status?: Database["public"]["Enums"]["tawfir_status"];
          updated_at?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      virtual_accounts: {
        Row: {
          account_name: string;
          account_number: string;
          balance: number;
          bank_name: string;
          created_at: string;
          id: string;
          merchant_id: string;
          owner_id: string;
        };
        Insert: {
          account_name: string;
          account_number: string;
          balance?: number;
          bank_name?: string;
          created_at?: string;
          id?: string;
          merchant_id: string;
          owner_id: string;
        };
        Update: {
          account_name?: string;
          account_number?: string;
          balance?: number;
          bank_name?: string;
          created_at?: string;
          id?: string;
          merchant_id?: string;
          owner_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "virtual_accounts_merchant_id_fkey";
            columns: ["merchant_id"];
            isOneToOne: false;
            referencedRelation: "merchants";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      is_group_admin: {
        Args: { _group_id: string; _user_id: string };
        Returns: boolean;
      };
      is_group_member: {
        Args: { _group_id: string; _user_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin" | "manager" | "staff";
      collection_channel:
        | "virtual_account"
        | "bank_transfer"
        | "qr"
        | "pos"
        | "payment_link"
        | "invoice";
      collection_status: "pending" | "successful" | "failed" | "reversed";
      financing_product: "murabaha" | "ijara" | "qard_hasan";
      financing_status:
        | "draft"
        | "submitted"
        | "screening"
        | "approved"
        | "disbursed"
        | "active"
        | "closed"
        | "rejected";
      invoice_status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
      kyc_status: "pending" | "in_review" | "approved" | "rejected";
      tawfir_frequency: "weekly" | "biweekly" | "monthly";
      tawfir_status: "active" | "completed" | "paused" | "cancelled";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "manager", "staff"],
      collection_channel: [
        "virtual_account",
        "bank_transfer",
        "qr",
        "pos",
        "payment_link",
        "invoice",
      ],
      collection_status: ["pending", "successful", "failed", "reversed"],
      financing_product: ["murabaha", "ijara", "qard_hasan"],
      financing_status: [
        "draft",
        "submitted",
        "screening",
        "approved",
        "disbursed",
        "active",
        "closed",
        "rejected",
      ],
      invoice_status: ["draft", "sent", "paid", "overdue", "cancelled"],
      kyc_status: ["pending", "in_review", "approved", "rejected"],
      tawfir_frequency: ["weekly", "biweekly", "monthly"],
      tawfir_status: ["active", "completed", "paused", "cancelled"],
    },
  },
} as const;
