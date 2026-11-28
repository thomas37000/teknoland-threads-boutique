import { supabase } from "@/integrations/supabase/client";

// Fail closed: profile fields never grant administrator privileges.
export const fetchUserRole = async (userId: string) => {
  try {
    const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId);
    if (error) return { role: null, isAdmin: false };
    const isAdmin = (data ?? []).some(({ role }) => role === "admin");
    return { role: isAdmin ? "admin" : "client", isAdmin };
  } catch {
    return { role: null, isAdmin: false };
  }
};
