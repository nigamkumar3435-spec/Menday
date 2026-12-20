/**
 * Database types for Menday.
 *
 * These mirror supabase/migrations/20261219000000_init.sql. If you add a
 * column or RPC later, update this file (or regenerate it with
 * `npx supabase gen types typescript`).
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          workshop_name: string;
          default_priority: Database["public"]["Enums"]["ticket_priority"];
          role: Database["public"]["Enums"]["user_role"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string;
          workshop_name?: string;
          default_priority?: Database["public"]["Enums"]["ticket_priority"];
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          workshop_name?: string;
          default_priority?: Database["public"]["Enums"]["ticket_priority"];
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tickets: {
        Row: {
          id: string;
          user_id: string;
          item_name: string;
          owner_name: string;
          owner_contact: string | null;
          category: Database["public"]["Enums"]["ticket_category"];
          issue: string;
          status: Database["public"]["Enums"]["ticket_status"];
          priority: Database["public"]["Enums"]["ticket_priority"];
          received_on: string;
          target_date: string | null;
          diagnosis: string | null;
          resolution_note: string | null;
          photo_path: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          item_name: string;
          owner_name: string;
          owner_contact?: string | null;
          category?: Database["public"]["Enums"]["ticket_category"];
          issue: string;
          status?: Database["public"]["Enums"]["ticket_status"];
          priority?: Database["public"]["Enums"]["ticket_priority"];
          received_on?: string;
          target_date?: string | null;
          diagnosis?: string | null;
          resolution_note?: string | null;
          photo_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          item_name?: string;
          owner_name?: string;
          owner_contact?: string | null;
          category?: Database["public"]["Enums"]["ticket_category"];
          issue?: string;
          status?: Database["public"]["Enums"]["ticket_status"];
          priority?: Database["public"]["Enums"]["ticket_priority"];
          received_on?: string;
          target_date?: string | null;
          diagnosis?: string | null;
          resolution_note?: string | null;
          photo_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      repair_notes: {
        Row: {
          id: string;
          ticket_id: string;
          user_id: string;
          body: string;
          minutes_spent: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          user_id: string;
          body: string;
          minutes_spent?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          ticket_id?: string;
          user_id?: string;
          body?: string;
          minutes_spent?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      my_dashboard_stats: {
        Args: Record<string, never>;
        Returns: Json;
      };
      admin_ticket_stats: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };
    Enums: {
      ticket_category:
        | "electronics"
        | "appliance"
        | "clothing"
        | "furniture"
        | "bicycle"
        | "toy"
        | "other";
      ticket_priority: "low" | "medium" | "high";
      ticket_status:
        | "intake"
        | "diagnosing"
        | "waiting_part"
        | "ready"
        | "collected"
        | "unrepairable";
      user_role: "user" | "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
export type RepairNote = Database["public"]["Tables"]["repair_notes"]["Row"];
export type TicketInsert = Database["public"]["Tables"]["tickets"]["Insert"];
export type TicketUpdate = Database["public"]["Tables"]["tickets"]["Update"];
export type TicketStatus = Database["public"]["Enums"]["ticket_status"];
export type TicketPriority = Database["public"]["Enums"]["ticket_priority"];
export type TicketCategory = Database["public"]["Enums"]["ticket_category"];
export type UserRole = Database["public"]["Enums"]["user_role"];
