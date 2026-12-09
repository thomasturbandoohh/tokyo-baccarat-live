export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          id: number
          maintenance: boolean
          notice_active: boolean
          notice_emoji: string
          notice_text: string
          notice_updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          maintenance?: boolean
          notice_active?: boolean
          notice_emoji?: string
          notice_text?: string
          notice_updated_at?: string
        }
        Update: {
          id?: number
          maintenance?: boolean
          notice_active?: boolean
          notice_emoji?: string
          notice_text?: string
          notice_updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          access_until: string | null
          avatar_url: string | null
          created_at: string
          email: string
          id: string
          name: string
          onboarding: Json | null
          onboarding_done: boolean
          sound_enabled: boolean
          status: Database["public"]["Enums"]["account_status"]
          terms_accepted_at: string | null
          vibration_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          access_until?: string | null
          avatar_url?: string | null
          created_at?: string
          email: string
          id: string
          name: string
          onboarding?: Json | null
          onboarding_done?: boolean
          sound_enabled?: boolean
          status?: Database["public"]["Enums"]["account_status"]
          terms_accepted_at?: string | null
          vibration_enabled?: boolean
        }
        Update: {
          access_until?: string | null
          avatar_url?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          onboarding?: Json | null
          onboarding_done?: boolean
          sound_enabled?: boolean
          status?: Database["public"]["Enums"]["account_status"]
          terms_accepted_at?: string | null
          vibration_enabled?: boolean
        }
        Relationships: []
      }
      robots: {
        Row: {
          enabled: boolean
          name: string
          provider: string
          slug: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          name: string
          provider: string
          slug: string
          sort?: number
        }
        Update: {
          enabled?: boolean
          name?: string
          provider?: string
          slug?: string
          sort?: number
        }
        Relationships: []
      }
      signal_meta: {
        Row: {
          last_round_id: string
          pattern: string
          score: number
          signal_id: string
          trigger_round_id: string
        }
        ComputedFields: never
        Insert: {
          last_round_id: string
          pattern: string
          score: number
          signal_id: string
          trigger_round_id: string
        }
        Update: {
          last_round_id?: string
          pattern?: string
          score?: number
          signal_id?: string
          trigger_round_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "signal_meta_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: true
            referencedRelation: "signals"
            referencedColumns: ["id"]
          },
        ]
      }
      signals: {
        Row: {
          bet_until: string
          created_at: string
          gale: number
          id: string
          robot: string
          settled_at: string | null
          side: string
          status: string
        }
        ComputedFields: never
        Insert: {
          bet_until: string
          created_at?: string
          gale?: number
          id?: string
          robot: string
          settled_at?: string | null
          side: string
          status?: string
        }
        Update: {
          bet_until?: string
          created_at?: string
          gale?: number
          id?: string
          robot?: string
          settled_at?: string | null
          side?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "signals_robot_fkey"
            columns: ["robot"]
            isOneToOne: false
            referencedRelation: "robots"
            referencedColumns: ["slug"]
          },
        ]
      }
      table_rounds: {
        Row: {
          banker_dice: number[]
          banker_score: number
          id: string
          outcome: string
          player_dice: number[]
          player_score: number
          settled_at: string
          started_at: string
        }
        ComputedFields: never
        Insert: {
          banker_dice?: number[]
          banker_score: number
          id: string
          outcome: string
          player_dice?: number[]
          player_score: number
          settled_at: string
          started_at: string
        }
        Update: {
          banker_dice?: number[]
          banker_score?: number
          id?: string
          outcome?: string
          player_dice?: number[]
          player_score?: number
          settled_at?: string
          started_at?: string
        }
        Relationships: []
      }
      table_state: {
        Row: {
          banker_pct: number
          connected: boolean
          player_pct: number
          robot: string
          tie_pct: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          banker_pct?: number
          connected?: boolean
          player_pct?: number
          robot: string
          tie_pct?: number
          updated_at?: string
        }
        Update: {
          banker_pct?: number
          connected?: boolean
          player_pct?: number
          robot?: string
          tie_pct?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "table_state_robot_fkey"
            columns: ["robot"]
            isOneToOne: true
            referencedRelation: "robots"
            referencedColumns: ["slug"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      worker_config: {
        Row: {
          api_key: string | null
          enabled: boolean
          id: number
          last_error: string | null
          last_ok_at: string | null
          lock_until: string
          worker_secret: string
          worker_url: string | null
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          enabled?: boolean
          id?: number
          last_error?: string | null
          last_ok_at?: string | null
          lock_until?: string
          worker_secret?: string
          worker_url?: string | null
        }
        Update: {
          api_key?: string | null
          enabled?: boolean
          id?: number
          last_error?: string | null
          last_ok_at?: string | null
          lock_until?: string
          worker_secret?: string
          worker_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _require_admin: { Args: Record<PropertyKey, never>; Returns: undefined }
      admin_api_disable: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      admin_api_reconnect: { Args: { _url: string }; Returns: undefined }
      admin_api_save: {
        Args: { _key: string; _url: string }
        Returns: undefined
      }
      admin_api_status: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_delete_user: { Args: { _user: string }; Returns: undefined }
      admin_set_access_until: {
        Args: { _until: string; _user: string }
        Returns: undefined
      }
      admin_set_status: {
        Args: {
          _status: Database["public"]["Enums"]["account_status"]
          _user: string
        }
        Returns: undefined
      }
      admin_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      has_access: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      kick_worker: { Args: Record<PropertyKey, never>; Returns: undefined }
      server_time: { Args: Record<PropertyKey, never>; Returns: string }
      worker_apply: { Args: { _p: Json; _secret: string }; Returns: undefined }
      worker_state: { Args: { _secret: string }; Returns: Json }
    }
    Enums: {
      account_status: "pending" | "approved" | "rejected" | "blocked"
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      account_status: ["pending", "approved", "rejected", "blocked"],
      app_role: ["admin", "user"],
    },
  },
} as const
