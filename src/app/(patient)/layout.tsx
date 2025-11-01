import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function PatientLayout({
  children,
}: {
    children: React.ReactNode;
}) {
  const supabase = await createClient();
  const{
    data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
        redirect("/auth/login");
    }
    if (session.user.user_metadata.role !== "patient") {
        redirect("/auth/login");
    }
    return <>{children}</>;
  }