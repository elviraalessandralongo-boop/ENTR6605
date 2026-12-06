
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "attendance": {
                  Row: {
                    "attended": boolean | null,"marked_by": string | null,"meetup_id": string,"profile_id": string,"rsvp": Database["public"]['Enums']["rsvp_answer"] | null,"rsvp_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attended"?: boolean | null,"marked_by"?: string | null,"meetup_id": string,"profile_id": string,"rsvp"?: Database["public"]['Enums']["rsvp_answer"] | null,"rsvp_at"?: string | null
                  }
                  Update: {
                    "attended"?: boolean | null,"marked_by"?: string | null,"meetup_id"?: string,"profile_id"?: string,"rsvp"?: Database["public"]['Enums']["rsvp_answer"] | null,"rsvp_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "attendance_marked_by_fkey"
      columns: ["marked_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attendance_meetup_id_fkey"
      columns: ["meetup_id"]
isOneToOne: false
      referencedRelation: "meetups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attendance_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"cafes": {
                  Row: {
                    "active": boolean,"address": string,"created_at": string,"id": string,"lat": number | null,"lng": number | null,"max_tables": number,"name": string,"notes": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"address": string,"created_at"?: string,"id"?: string,"lat"?: number | null,"lng"?: number | null,"max_tables"?: number,"name": string,"notes"?: string | null
                  }
                  Update: {
                    "active"?: boolean,"address"?: string,"created_at"?: string,"id"?: string,"lat"?: number | null,"lng"?: number | null,"max_tables"?: number,"name"?: string,"notes"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"check_ins": {
                  Row: {
                    "expires_at": string,"id": string,"outcome": Database["public"]['Enums']["check_in_outcome"] | null,"profile_id": string,"reason": string,"resolved_at": string | null,"responded_at": string | null,"response": Database["public"]['Enums']["check_in_response"] | null,"sent_at": string,"token": string
                  }
                  ComputedFields: never
                  Insert: {
                    "expires_at"?: string,"id"?: string,"outcome"?: Database["public"]['Enums']["check_in_outcome"] | null,"profile_id": string,"reason"?: string,"resolved_at"?: string | null,"responded_at"?: string | null,"response"?: Database["public"]['Enums']["check_in_response"] | null,"sent_at"?: string,"token"?: string
                  }
                  Update: {
                    "expires_at"?: string,"id"?: string,"outcome"?: Database["public"]['Enums']["check_in_outcome"] | null,"profile_id"?: string,"reason"?: string,"resolved_at"?: string | null,"responded_at"?: string | null,"response"?: Database["public"]['Enums']["check_in_response"] | null,"sent_at"?: string,"token"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "check_ins_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"enrollments": {
                  Row: {
                    "created_at": string,"preferred_cafe_ids": (string)[],"profile_id": string,"season_id": string,"status": Database["public"]['Enums']["enrollment_status"],"waitlisted_at": string | null,"willing_to_captain": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"preferred_cafe_ids"?: (string)[],"profile_id": string,"season_id": string,"status"?: Database["public"]['Enums']["enrollment_status"],"waitlisted_at"?: string | null,"willing_to_captain"?: boolean
                  }
                  Update: {
                    "created_at"?: string,"preferred_cafe_ids"?: (string)[],"profile_id"?: string,"season_id"?: string,"status"?: Database["public"]['Enums']["enrollment_status"],"waitlisted_at"?: string | null,"willing_to_captain"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "enrollments_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_season_id_fkey"
      columns: ["season_id"]
isOneToOne: false
      referencedRelation: "seasons"
      referencedColumns: ["id"]
    }
                  ]
                },"meetups": {
                  Row: {
                    "captain_note": string | null,"id": string,"starts_at": string,"status": Database["public"]['Enums']["meetup_status"],"table_id": string,"week_number": number
                  }
                  ComputedFields: never
                  Insert: {
                    "captain_note"?: string | null,"id"?: string,"starts_at": string,"status"?: Database["public"]['Enums']["meetup_status"],"table_id": string,"week_number": number
                  }
                  Update: {
                    "captain_note"?: string | null,"id"?: string,"starts_at"?: string,"status"?: Database["public"]['Enums']["meetup_status"],"table_id"?: string,"week_number"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "meetups_table_id_fkey"
      columns: ["table_id"]
isOneToOne: false
      referencedRelation: "tables"
      referencedColumns: ["id"]
    }
                  ]
                },"membership_events": {
                  Row: {
                    "actor": Database["public"]['Enums']["status_actor"],"actor_id": string | null,"created_at": string,"from_status": Database["public"]['Enums']["member_status"] | null,"id": number,"profile_id": string,"reason": string | null,"to_status": Database["public"]['Enums']["member_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actor": Database["public"]['Enums']["status_actor"],"actor_id"?: string | null,"created_at"?: string,"from_status"?: Database["public"]['Enums']["member_status"] | null,"id"?: never,"profile_id": string,"reason"?: string | null,"to_status": Database["public"]['Enums']["member_status"]
                  }
                  Update: {
                    "actor"?: Database["public"]['Enums']["status_actor"],"actor_id"?: string | null,"created_at"?: string,"from_status"?: Database["public"]['Enums']["member_status"] | null,"id"?: never,"profile_id"?: string,"reason"?: string | null,"to_status"?: Database["public"]['Enums']["member_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "membership_events_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "membership_events_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profile_availability": {
                  Row: {
                    "profile_id": string,"slot_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "profile_id": string,"slot_id": number
                  }
                  Update: {
                    "profile_id"?: string,"slot_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "profile_availability_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "profile_availability_slot_id_fkey"
      columns: ["slot_id"]
isOneToOne: false
      referencedRelation: "time_slots"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "agreed_rules_at": string | null,"bio": string | null,"company": string | null,"created_at": string,"email": string,"first_name": string | null,"id": string,"interests": (string)[] | null,"job_function": string | null,"last_name": string | null,"neighbourhood": string | null,"onboarded_at": string | null,"role": Database["public"]['Enums']["member_role"],"status": Database["public"]['Enums']["member_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agreed_rules_at"?: string | null,"bio"?: string | null,"company"?: string | null,"created_at"?: string,"email": string,"first_name"?: string | null,"id": string,"interests"?: (string)[] | null,"job_function"?: string | null,"last_name"?: string | null,"neighbourhood"?: string | null,"onboarded_at"?: string | null,"role"?: Database["public"]['Enums']["member_role"],"status"?: Database["public"]['Enums']["member_status"],"updated_at"?: string
                  }
                  Update: {
                    "agreed_rules_at"?: string | null,"bio"?: string | null,"company"?: string | null,"created_at"?: string,"email"?: string,"first_name"?: string | null,"id"?: string,"interests"?: (string)[] | null,"job_function"?: string | null,"last_name"?: string | null,"neighbourhood"?: string | null,"onboarded_at"?: string | null,"role"?: Database["public"]['Enums']["member_role"],"status"?: Database["public"]['Enums']["member_status"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reports": {
                  Row: {
                    "created_at": string,"details": string,"id": string,"meetup_id": string | null,"reason": Database["public"]['Enums']["report_reason"],"reporter_id": string,"resolved_at": string | null,"status": Database["public"]['Enums']["report_status"],"subject_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"details": string,"id"?: string,"meetup_id"?: string | null,"reason": Database["public"]['Enums']["report_reason"],"reporter_id": string,"resolved_at"?: string | null,"status"?: Database["public"]['Enums']["report_status"],"subject_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"details"?: string,"id"?: string,"meetup_id"?: string | null,"reason"?: Database["public"]['Enums']["report_reason"],"reporter_id"?: string,"resolved_at"?: string | null,"status"?: Database["public"]['Enums']["report_status"],"subject_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "reports_meetup_id_fkey"
      columns: ["meetup_id"]
isOneToOne: false
      referencedRelation: "meetups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reports_reporter_id_fkey"
      columns: ["reporter_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reports_subject_id_fkey"
      columns: ["subject_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"roster_changes": {
                  Row: {
                    "applied_at": string | null,"created_at": string,"created_by": string | null,"effective_on": string,"from_table_id": string | null,"id": string,"kind": Database["public"]['Enums']["roster_change_kind"],"profile_id": string | null,"reason": string,"season_id": string,"status": Database["public"]['Enums']["roster_change_status"],"to_table_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "applied_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"effective_on": string,"from_table_id"?: string | null,"id"?: string,"kind": Database["public"]['Enums']["roster_change_kind"],"profile_id"?: string | null,"reason": string,"season_id": string,"status"?: Database["public"]['Enums']["roster_change_status"],"to_table_id"?: string | null
                  }
                  Update: {
                    "applied_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"effective_on"?: string,"from_table_id"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["roster_change_kind"],"profile_id"?: string | null,"reason"?: string,"season_id"?: string,"status"?: Database["public"]['Enums']["roster_change_status"],"to_table_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "roster_changes_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "roster_changes_from_table_id_fkey"
      columns: ["from_table_id"]
isOneToOne: false
      referencedRelation: "tables"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "roster_changes_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "roster_changes_season_id_fkey"
      columns: ["season_id"]
isOneToOne: false
      referencedRelation: "seasons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "roster_changes_to_table_id_fkey"
      columns: ["to_table_id"]
isOneToOne: false
      referencedRelation: "tables"
      referencedColumns: ["id"]
    }
                  ]
                },"seasons": {
                  Row: {
                    "created_at": string,"default_duration_minutes": number,"default_start_time": string,"default_weekday": number,"enrollment_closes_at": string | null,"id": string,"name": string,"starts_on": string,"status": Database["public"]['Enums']["season_status"],"weeks": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"default_duration_minutes"?: number,"default_start_time"?: string,"default_weekday"?: number,"enrollment_closes_at"?: string | null,"id"?: string,"name": string,"starts_on": string,"status"?: Database["public"]['Enums']["season_status"],"weeks": number
                  }
                  Update: {
                    "created_at"?: string,"default_duration_minutes"?: number,"default_start_time"?: string,"default_weekday"?: number,"enrollment_closes_at"?: string | null,"id"?: string,"name"?: string,"starts_on"?: string,"status"?: Database["public"]['Enums']["season_status"],"weeks"?: number
                  }
                  Relationships: [
                    
                  ]
                },"table_members": {
                  Row: {
                    "id": string,"joined_on": string,"left_on": string | null,"left_reason": string | null,"profile_id": string,"season_id": string,"table_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"joined_on"?: string,"left_on"?: string | null,"left_reason"?: string | null,"profile_id": string,"season_id": string,"table_id": string
                  }
                  Update: {
                    "id"?: string,"joined_on"?: string,"left_on"?: string | null,"left_reason"?: string | null,"profile_id"?: string,"season_id"?: string,"table_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "table_members_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "table_members_season_id_fkey"
      columns: ["season_id"]
isOneToOne: false
      referencedRelation: "seasons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "table_members_table_id_fkey"
      columns: ["table_id"]
isOneToOne: false
      referencedRelation: "tables"
      referencedColumns: ["id"]
    }
                  ]
                },"tables": {
                  Row: {
                    "cafe_id": string,"captain_id": string | null,"created_at": string,"duration_minutes": number,"id": string,"label": string,"merged_into": string | null,"season_id": string,"start_time": string,"status": Database["public"]['Enums']["table_status"],"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cafe_id": string,"captain_id"?: string | null,"created_at"?: string,"duration_minutes"?: number,"id"?: string,"label": string,"merged_into"?: string | null,"season_id": string,"start_time": string,"status"?: Database["public"]['Enums']["table_status"],"weekday": number
                  }
                  Update: {
                    "cafe_id"?: string,"captain_id"?: string | null,"created_at"?: string,"duration_minutes"?: number,"id"?: string,"label"?: string,"merged_into"?: string | null,"season_id"?: string,"start_time"?: string,"status"?: Database["public"]['Enums']["table_status"],"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "tables_cafe_id_fkey"
      columns: ["cafe_id"]
isOneToOne: false
      referencedRelation: "cafes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tables_captain_id_fkey"
      columns: ["captain_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tables_merged_into_fkey"
      columns: ["merged_into"]
isOneToOne: false
      referencedRelation: "tables"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tables_season_id_fkey"
      columns: ["season_id"]
isOneToOne: false
      referencedRelation: "seasons"
      referencedColumns: ["id"]
    }
                  ]
                },"time_slots": {
                  Row: {
                    "active": boolean,"duration_minutes": number,"id": number,"is_pilot_default": boolean,"start_time": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"duration_minutes"?: number,"id"?: never,"is_pilot_default"?: boolean,"start_time": string,"weekday": number
                  }
                  Update: {
                    "active"?: boolean,"duration_minutes"?: number,"id"?: never,"is_pilot_default"?: boolean,"start_time"?: string,"weekday"?: number
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "past_tablemates": {
                  Row: {
                    "profile_a": string | null,"profile_b": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "change_member_status":
{ Args: { "p_profile_id": string,"p_reason": string,"p_status": Database["public"]['Enums']["member_status"] }; Returns: undefined
                           },
"get_tablemates":
{ Args: Record<PropertyKey, never>; Returns: {
              "bio": string,"display_name": string,"interests": (string)[],"is_captain": boolean,"job_function": string,"neighbourhood": string,"profile_id": string,"table_id": string
            }[]
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_captain_of":
{ Args: { "p_table_id": string }; Returns: boolean
                           },
"mark_attendance":
{ Args: { "p_attended": boolean,"p_meetup_id": string,"p_profile_id": string }; Returns: undefined
                           },
"my_active_table_ids":
{ Args: Record<PropertyKey, never>; Returns: string[]
                           }
          }
          Enums: {
            "check_in_outcome": "kept"|"left"|"paused","check_in_response": "stay"|"leave","enrollment_status": "enrolled"|"waitlisted"|"withdrawn","meetup_status": "scheduled"|"held"|"cancelled","member_role": "member"|"admin","member_status": "active"|"paused"|"left","report_reason": "selling"|"conduct"|"other","report_status": "open"|"resolved","roster_change_kind": "seat_from_waitlist"|"remove_member"|"merge_tables","roster_change_status": "pending"|"applied"|"cancelled","rsvp_answer": "yes"|"no","season_status": "draft"|"enrolling"|"matching"|"active"|"completed","status_actor": "self"|"admin"|"system","table_status": "active"|"merged"|"closed"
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
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "check_in_outcome": ["kept", "left", "paused"],"check_in_response": ["stay", "leave"],"enrollment_status": ["enrolled", "waitlisted", "withdrawn"],"meetup_status": ["scheduled", "held", "cancelled"],"member_role": ["member", "admin"],"member_status": ["active", "paused", "left"],"report_reason": ["selling", "conduct", "other"],"report_status": ["open", "resolved"],"roster_change_kind": ["seat_from_waitlist", "remove_member", "merge_tables"],"roster_change_status": ["pending", "applied", "cancelled"],"rsvp_answer": ["yes", "no"],"season_status": ["draft", "enrolling", "matching", "active", "completed"],"status_actor": ["self", "admin", "system"],"table_status": ["active", "merged", "closed"]
          }
        }
} as const
