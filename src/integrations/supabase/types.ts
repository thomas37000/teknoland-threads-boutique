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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      airtable_usage: {
        Row: {
          count: number
          month: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          month: string
          updated_at?: string
        }
        Update: {
          count?: number
          month?: string
          updated_at?: string
        }
        Relationships: []
      }
      artistes: {
        Row: {
          actif: Database["public"]["Enums"]["actif_state"]
          avatar: string | null
          created_at: string
          echange: boolean | null
          followers: number | null
          "followers _delat": number | null
          followers_count: number | null
          id: number
          last_sync: string | null
          relais: string | null
          sacem_enregistré: boolean | null
          soundcloud_permalink: string | null
          soundcloud_url: string | null
          soundcloud_username: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          actif: Database["public"]["Enums"]["actif_state"]
          avatar?: string | null
          created_at?: string
          echange?: boolean | null
          followers?: number | null
          "followers _delat"?: number | null
          followers_count?: number | null
          id?: number
          last_sync?: string | null
          relais?: string | null
          sacem_enregistré?: boolean | null
          soundcloud_permalink?: string | null
          soundcloud_url?: string | null
          soundcloud_username?: string | null
          username?: string | null
        }
        Update: {
          actif?: Database["public"]["Enums"]["actif_state"]
          avatar?: string | null
          created_at?: string
          echange?: boolean | null
          followers?: number | null
          "followers _delat"?: number | null
          followers_count?: number | null
          id?: number
          last_sync?: string | null
          relais?: string | null
          sacem_enregistré?: boolean | null
          soundcloud_permalink?: string | null
          soundcloud_url?: string | null
          soundcloud_username?: string | null
          username?: string | null
        }
        Relationships: []
      }
      blog_comments: {
        Row: {
          approved: boolean
          author_name: string
          content: string
          created_at: string
          id: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          author_name: string
          content: string
          created_at?: string
          id?: string
          post_id: string
        }
        Update: {
          approved?: boolean
          author_name?: string
          content?: string
          created_at?: string
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          category: string | null
          content: NonNullable<Json>
          cover_image: string | null
          created_at: string
          editor_mode: string
          excerpt: string | null
          id: string
          published_at: string | null
          slug: string
          status: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content?: NonNullable<Json>
          cover_image?: string | null
          created_at?: string
          editor_mode?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          slug: string
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: NonNullable<Json>
          cover_image?: string | null
          created_at?: string
          editor_mode?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          slug?: string
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          color: string | null
          created_at: string
          id: string
          product_id: string
          quantity: number
          size: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
          size?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          size?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      contacts: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      depenses_mois: {
        Row: {
          annee: string
          created_at: string
          id: string
          mois: string | null
          semaine_moyenne: number
          total: number
        }
        ComputedFields: never
        Insert: {
          annee: string
          created_at?: string
          id?: string
          mois?: string | null
          semaine_moyenne?: number
          total?: number
        }
        Update: {
          annee?: string
          created_at?: string
          id?: string
          mois?: string | null
          semaine_moyenne?: number
          total?: number
        }
        Relationships: []
      }
      discogs_releases: {
        Row: {
          artist: string | null
          created_at: string
          current_collection_count: number
          current_wantlist_count: number
          discogs_url: string | null
          id: string
          last_synced_at: string | null
          lowest_price: number | null
          num_for_sale: number
          release_id: number
          thumbnail: string | null
          title: string
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          artist?: string | null
          created_at?: string
          current_collection_count?: number
          current_wantlist_count?: number
          discogs_url?: string | null
          id?: string
          last_synced_at?: string | null
          lowest_price?: number | null
          num_for_sale?: number
          release_id: number
          thumbnail?: string | null
          title: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          artist?: string | null
          created_at?: string
          current_collection_count?: number
          current_wantlist_count?: number
          discogs_url?: string | null
          id?: string
          last_synced_at?: string | null
          lowest_price?: number | null
          num_for_sale?: number
          release_id?: number
          thumbnail?: string | null
          title?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      discogs_stats_history: {
        Row: {
          collection_count: number
          delta_collection: number
          delta_for_sale: number
          delta_wantlist: number
          for_sale_count: number
          id: string
          recorded_at: string
          release_id: number
          wantlist_count: number
        }
        ComputedFields: never
        Insert: {
          collection_count?: number
          delta_collection?: number
          delta_for_sale?: number
          delta_wantlist?: number
          for_sale_count?: number
          id?: string
          recorded_at?: string
          release_id: number
          wantlist_count?: number
        }
        Update: {
          collection_count?: number
          delta_collection?: number
          delta_for_sale?: number
          delta_wantlist?: number
          for_sale_count?: number
          id?: string
          recorded_at?: string
          release_id?: number
          wantlist_count?: number
        }
        Relationships: []
      }
      discogs_sync_state: {
        Row: {
          id: string
          last_admin_viewed_at: string | null
          last_full_sync_at: string | null
          last_stats_cursor: number
          last_stats_sync_at: string | null
          singleton: boolean
          unseen_collection_delta: number
          unseen_for_sale_delta: number
          unseen_wantlist_delta: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          last_admin_viewed_at?: string | null
          last_full_sync_at?: string | null
          last_stats_cursor?: number
          last_stats_sync_at?: string | null
          singleton?: boolean
          unseen_collection_delta?: number
          unseen_for_sale_delta?: number
          unseen_wantlist_delta?: number
          updated_at?: string
        }
        Update: {
          id?: string
          last_admin_viewed_at?: string | null
          last_full_sync_at?: string | null
          last_stats_cursor?: number
          last_stats_sync_at?: string | null
          singleton?: boolean
          unseen_collection_delta?: number
          unseen_for_sale_delta?: number
          unseen_wantlist_delta?: number
          updated_at?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      ideas: {
        Row: {
          cat_ideas: string | null
          created_at: string
          desc: string | null
          id: number
          priority: string
        }
        ComputedFields: never
        Insert: {
          cat_ideas?: string | null
          created_at?: string
          desc?: string | null
          id?: number
          priority?: string
        }
        Update: {
          cat_ideas?: string | null
          created_at?: string
          desc?: string | null
          id?: number
          priority?: string
        }
        Relationships: []
      }
      lovable: {
        Row: {
          created_at: string
          id: string
          prompt: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prompt?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          prompt?: number | null
        }
        Relationships: []
      }
      newsletter_subscriptions: {
        Row: {
          confirmation_token: string
          confirmed: boolean
          confirmed_at: string | null
          created_at: string
          email: string
          id: string
          unsubscribed: boolean
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          confirmation_token: string
          confirmed?: boolean
          confirmed_at?: string | null
          created_at?: string
          email: string
          id?: string
          unsubscribed?: boolean
          unsubscribed_at?: string | null
        }
        Update: {
          confirmation_token?: string
          confirmed?: boolean
          confirmed_at?: string | null
          created_at?: string
          email?: string
          id?: string
          unsubscribed?: boolean
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          color: string | null
          external_ref: string | null
          id: string
          item_image: string | null
          item_name: string | null
          item_type: string
          order_id: string
          price: number
          product_id: string | null
          quantity: number
          size: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          external_ref?: string | null
          id?: string
          item_image?: string | null
          item_name?: string | null
          item_type?: string
          order_id: string
          price: number
          product_id?: string | null
          quantity: number
          size?: string | null
        }
        Update: {
          color?: string | null
          external_ref?: string | null
          id?: string
          item_image?: string | null
          item_name?: string | null
          item_type?: string
          order_id?: string
          price?: number
          product_id?: string | null
          quantity?: number
          size?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          id: string
          status: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          status?: string
          total: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string
          colors: string[] | null
          created_at: string
          description: string
          id: string
          image: string
          images: string[] | null
          is_new: boolean | null
          name: string
          price: number
          seller_id: string | null
          size_stocks: Json | null
          sizes: string[] | null
          slug: string | null
          sold_price: number | null
          stock: number
          variations: Json | null
        }
        ComputedFields: never
        Insert: {
          category: string
          colors?: string[] | null
          created_at?: string
          description: string
          id?: string
          image: string
          images?: string[] | null
          is_new?: boolean | null
          name: string
          price: number
          seller_id?: string | null
          size_stocks?: Json | null
          sizes?: string[] | null
          slug?: string | null
          sold_price?: number | null
          stock?: number
          variations?: Json | null
        }
        Update: {
          category?: string
          colors?: string[] | null
          created_at?: string
          description?: string
          id?: string
          image?: string
          images?: string[] | null
          is_new?: boolean | null
          name?: string
          price?: number
          seller_id?: string | null
          size_stocks?: Json | null
          sizes?: string[] | null
          slug?: string | null
          sold_price?: number | null
          stock?: number
          variations?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          accountStatus: string | null
          address: string | null
          avatar_url: string | null
          brand_name: string | null
          email: string
          firstname: string | null
          full_name: string | null
          id: string
          lastname: string | null
          lastPurchase: string | null
          phone: string | null
          roles: string
          totalOrders: number | null
          totalSpent: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accountStatus?: string | null
          address?: string | null
          avatar_url?: string | null
          brand_name?: string | null
          email: string
          firstname?: string | null
          full_name?: string | null
          id: string
          lastname?: string | null
          lastPurchase?: string | null
          phone?: string | null
          roles?: string
          totalOrders?: number | null
          totalSpent?: number | null
          updated_at?: string | null
        }
        Update: {
          accountStatus?: string | null
          address?: string | null
          avatar_url?: string | null
          brand_name?: string | null
          email?: string
          firstname?: string | null
          full_name?: string | null
          id?: string
          lastname?: string | null
          lastPurchase?: string | null
          phone?: string | null
          roles?: string
          totalOrders?: number | null
          totalSpent?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      settings: {
        Row: {
          airtable_monthly_quota: number
          created_at: string
          hero_bg: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          airtable_monthly_quota?: number
          created_at?: string
          hero_bg?: string | null
          id?: string
        }
        Update: {
          airtable_monthly_quota?: number
          created_at?: string
          hero_bg?: string | null
          id?: string
        }
        Relationships: []
      }
      shop_filters: {
        Row: {
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          name: string
          options: string[] | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          name: string
          options?: string[] | null
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          name?: string
          options?: string[] | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_seller_profiles: {
        Row: {
          brand_name: string | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          brand_name?: string | null
          id?: string | null
        }
        Update: {
          brand_name?: string | null
          id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      apply_bucket_storage_policies: {
        Args: { bucket: string }
        Returns: undefined
      }
      generate_strict_slug: { Args: { input: string }; Returns: string }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_discogs_cron_secret: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_profile_roles: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_airtable_usage: { Args: { _delta?: number }; Returns: number }
      remove_bucket_storage_policies: {
        Args: { bucket: string }
        Returns: undefined
      }
      set_user_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
      slugify: { Args: { input: string }; Returns: string }
    }
    Enums: {
      actif_state: "compose" | "compose un peu" | "ne compose plus" | "en pause"
      app_role: "admin" | "client"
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
      actif_state: ["compose", "compose un peu", "ne compose plus", "en pause"],
      app_role: ["admin", "client"],
    },
  },
} as const
