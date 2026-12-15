
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "calorie_options": {
                  Row: {
                    "created_at": string,"daily_need_kcal": number,"description": string,"goal": string,"id": string,"is_active": boolean,"kcal_per_meal": number,"name": string,"position": number,"protein_g": number,"slug": string,"tagline": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"daily_need_kcal": number,"description"?: string,"goal": string,"id"?: string,"is_active"?: boolean,"kcal_per_meal": number,"name": string,"position"?: number,"protein_g": number,"slug": string,"tagline"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"daily_need_kcal"?: number,"description"?: string,"goal"?: string,"id"?: string,"is_active"?: boolean,"kcal_per_meal"?: number,"name"?: string,"position"?: number,"protein_g"?: number,"slug"?: string,"tagline"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"delivery_areas": {
                  Row: {
                    "created_at": string,"id": string,"is_active": boolean,"name": string,"position": number,"route": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_active"?: boolean,"name": string,"position"?: number,"route"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_active"?: boolean,"name"?: string,"position"?: number,"route"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"dish_nutrition": {
                  Row: {
                    "dish_id": string,"kcal": number,"option_id": string,"protein_g": number
                  }
                  ComputedFields: never
                  Insert: {
                    "dish_id": string,"kcal": number,"option_id": string,"protein_g": number
                  }
                  Update: {
                    "dish_id"?: string,"kcal"?: number,"option_id"?: string,"protein_g"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "dish_nutrition_dish_id_fkey"
      columns: ["dish_id"]
isOneToOne: false
      referencedRelation: "dishes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "dish_nutrition_option_id_fkey"
      columns: ["option_id"]
isOneToOne: false
      referencedRelation: "calorie_options"
      referencedColumns: ["id"]
    }
                  ]
                },"dishes": {
                  Row: {
                    "allergens": (string)[],"created_at": string,"description": string,"id": string,"image_id": string | null,"is_active": boolean,"name": string,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "allergens"?: (string)[],"created_at"?: string,"description"?: string,"id"?: string,"image_id"?: string | null,"is_active"?: boolean,"name": string,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "allergens"?: (string)[],"created_at"?: string,"description"?: string,"id"?: string,"image_id"?: string | null,"is_active"?: boolean,"name"?: string,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dishes_image_id_fkey"
      columns: ["image_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"kitchen_progress": {
                  Row: {
                    "meal": string,"service_date": string,"stage": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "meal": string,"service_date": string,"stage"?: string,"updated_at"?: string
                  }
                  Update: {
                    "meal"?: string,"service_date"?: string,"stage"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"media": {
                  Row: {
                    "alt": string,"bucket": string,"created_at": string,"created_by": string | null,"height": number | null,"id": string,"kind": string,"mime_type": string | null,"path": string,"size_bytes": number | null,"updated_at": string,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string,"bucket"?: string,"created_at"?: string,"created_by"?: string | null,"height"?: number | null,"id"?: string,"kind": string,"mime_type"?: string | null,"path": string,"size_bytes"?: number | null,"updated_at"?: string,"width"?: number | null
                  }
                  Update: {
                    "alt"?: string,"bucket"?: string,"created_at"?: string,"created_by"?: string | null,"height"?: number | null,"id"?: string,"kind"?: string,"mime_type"?: string | null,"path"?: string,"size_bytes"?: number | null,"updated_at"?: string,"width"?: number | null
                  }
                  Relationships: [
                    
                  ]
                },"menu_slots": {
                  Row: {
                    "dish_id": string,"id": string,"meal": string,"week": number,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "dish_id": string,"id"?: string,"meal": string,"week": number,"weekday": number
                  }
                  Update: {
                    "dish_id"?: string,"id"?: string,"meal"?: string,"week"?: number,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_slots_dish_id_fkey"
      columns: ["dish_id"]
isOneToOne: false
      referencedRelation: "dishes"
      referencedColumns: ["id"]
    }
                  ]
                },"page_sections": {
                  Row: {
                    "created_at": string,"data": NonNullable<Json>,"id": string,"is_visible": boolean,"page_id": string,"position": number,"type": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data"?: NonNullable<Json>,"id"?: string,"is_visible"?: boolean,"page_id": string,"position"?: number,"type": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"data"?: NonNullable<Json>,"id"?: string,"is_visible"?: boolean,"page_id"?: string,"position"?: number,"type"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "page_sections_page_id_fkey"
      columns: ["page_id"]
isOneToOne: false
      referencedRelation: "pages"
      referencedColumns: ["id"]
    }
                  ]
                },"pages": {
                  Row: {
                    "created_at": string,"id": string,"is_published": boolean,"og_image_id": string | null,"seo_description": string | null,"seo_title": string | null,"slug": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_published"?: boolean,"og_image_id"?: string | null,"seo_description"?: string | null,"seo_title"?: string | null,"slug": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_published"?: boolean,"og_image_id"?: string | null,"seo_description"?: string | null,"seo_title"?: string | null,"slug"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pages_og_image_id_fkey"
      columns: ["og_image_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"plan_prices": {
                  Row: {
                    "created_at": string,"days": number,"id": string,"is_featured": boolean,"label": string,"option_id": string,"price_total": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"days": number,"id"?: string,"is_featured"?: boolean,"label": string,"option_id": string,"price_total": number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"days"?: number,"id"?: string,"is_featured"?: boolean,"label"?: string,"option_id"?: string,"price_total"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plan_prices_option_id_fkey"
      columns: ["option_id"]
isOneToOne: false
      referencedRelation: "calorie_options"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "address": string | null,"allergies": (string)[],"area_id": string | null,"created_at": string,"full_name": string | null,"id": string,"phone": string | null,"protein_preference": string,"role": Database["public"]['Enums']["staff_role"] | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"allergies"?: (string)[],"area_id"?: string | null,"created_at"?: string,"full_name"?: string | null,"id": string,"phone"?: string | null,"protein_preference"?: string,"role"?: Database["public"]['Enums']["staff_role"] | null,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string | null,"allergies"?: (string)[],"area_id"?: string | null,"created_at"?: string,"full_name"?: string | null,"id"?: string,"phone"?: string | null,"protein_preference"?: string,"role"?: Database["public"]['Enums']["staff_role"] | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "delivery_areas"
      referencedColumns: ["id"]
    }
                  ]
                },"site_settings": {
                  Row: {
                    "data": NonNullable<Json>,"id": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "data"?: NonNullable<Json>,"id"?: number,"updated_at"?: string
                  }
                  Update: {
                    "data"?: NonNullable<Json>,"id"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"subscription_days": {
                  Row: {
                    "delivery_date": string,"id": string,"status": Database["public"]['Enums']["delivery_day_status"],"subscription_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "delivery_date": string,"id"?: string,"status"?: Database["public"]['Enums']["delivery_day_status"],"subscription_id": string,"updated_at"?: string
                  }
                  Update: {
                    "delivery_date"?: string,"id"?: string,"status"?: Database["public"]['Enums']["delivery_day_status"],"subscription_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscription_days_subscription_id_fkey"
      columns: ["subscription_id"]
isOneToOne: false
      referencedRelation: "subscriptions"
      referencedColumns: ["id"]
    }
                  ]
                },"subscriptions": {
                  Row: {
                    "address": string,"allergies": (string)[],"area_id": string | null,"basmati": boolean,"cash_due": number,"cash_received_at": string | null,"code": string,"created_at": string,"customer_id": string,"customer_name": string,"id": string,"notes": string,"option_id": string,"paid_at": string | null,"payment_method": string,"phone": string,"plan_days": number,"price_total": number,"protein_preference": string,"start_date": string,"status": Database["public"]['Enums']["subscription_status"],"transaction_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address": string,"allergies"?: (string)[],"area_id"?: string | null,"basmati"?: boolean,"cash_due"?: number,"cash_received_at"?: string | null,"code"?: string,"created_at"?: string,"customer_id": string,"customer_name": string,"id"?: string,"notes"?: string,"option_id": string,"paid_at"?: string | null,"payment_method": string,"phone": string,"plan_days": number,"price_total": number,"protein_preference"?: string,"start_date": string,"status"?: Database["public"]['Enums']["subscription_status"],"transaction_id": string,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string,"allergies"?: (string)[],"area_id"?: string | null,"basmati"?: boolean,"cash_due"?: number,"cash_received_at"?: string | null,"code"?: string,"created_at"?: string,"customer_id"?: string,"customer_name"?: string,"id"?: string,"notes"?: string,"option_id"?: string,"paid_at"?: string | null,"payment_method"?: string,"phone"?: string,"plan_days"?: number,"price_total"?: number,"protein_preference"?: string,"start_date"?: string,"status"?: Database["public"]['Enums']["subscription_status"],"transaction_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscriptions_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "delivery_areas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_option_id_fkey"
      columns: ["option_id"]
isOneToOne: false
      referencedRelation: "calorie_options"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "can_edit_content":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"cancel_subscription":
{ Args: { "p_subscription_id": string }; Returns: undefined
                           },
"cash_advance":
{ Args: { "p_days": number,"p_total": number }; Returns: number
                           },
"cash_on_delivery_enabled":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"confirm_payment":
{ Args: { "p_subscription_id": string }; Returns: undefined
                           },
"create_subscription":
{ Args: { "p_address": string,"p_allergies": (string)[],"p_area_id": string,"p_basmati": boolean,"p_cash_on_delivery"?: boolean,"p_customer_name": string,"p_days": number,"p_notes": string,"p_option_slug": string,"p_payment_method": string,"p_phone": string,"p_protein_preference": string,"p_start_date": string,"p_transaction_id": string }; Returns: {
              "cash_due": number,"code": string,"id": string,"price_total": number
            }[]
                           },
"current_staff_role":
{ Args: Record<PropertyKey, never>; Returns: Database["public"]['Enums']["staff_role"]
                           },
"dhaka_today":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"is_day_locked":
{ Args: { "d": string }; Returns: boolean
                           },
"is_owner":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"next_delivery_date":
{ Args: { "d": string }; Returns: string
                           },
"order_setting":
{ Args: { "fallback": number,"key": string }; Returns: number
                           },
"set_cash_received":
{ Args: { "p_received": boolean,"p_subscription_id": string }; Returns: undefined
                           },
"set_day_paused":
{ Args: { "p_day_id": string,"p_paused": boolean }; Returns: undefined
                           },
"set_staff_role":
{ Args: { "p_email": string,"p_role": Database["public"]['Enums']["staff_role"] }; Returns: undefined
                           }
          }
          Enums: {
            "delivery_day_status": "scheduled"|"paused"|"delivered"|"missed","staff_role": "owner"|"editor"|"kitchen"|"packing"|"delivery","subscription_status": "pending_payment"|"active"|"completed"|"cancelled"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "delivery_day_status": ["scheduled", "paused", "delivered", "missed"],"staff_role": ["owner", "editor", "kitchen", "packing", "delivery"],"subscription_status": ["pending_payment", "active", "completed", "cancelled"]
          }
        }
} as const
