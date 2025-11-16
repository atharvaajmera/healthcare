"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { z } from "zod";

export interface AuthFormState {
  message: string;
  success: boolean;
  iserror?: boolean;
}

const signupSchema = z.object({
  name: z.string().min(1, "Name is required."),
  email: z.email(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Password is required."),
  role: z.enum(["patient", "admin", "doctor", "pharmacist", "driver"]),
});

export async function signup(
  prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const supabase = await createClient();

  const validatedFields = signupSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      message: "Invalid data. Please check your inputs.",
      success: false,
    };
  }

  const { name, email, password } = validatedFields.data;
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name,
        role: "patient",
      },
    },
  });

  if (authError) {
    console.log("Supabase Auth Error:", authError.message);
    return { message: authError.message, success: false };
  }

  if (authData.user && authData.user.id) {
    const { error: profileError } = await supabase.from("profiles").insert({
      id: authData.user.id,
      name: name,
      email: email,
      role: "patient",
      created_at: new Date().toISOString(),
    });

    if (profileError) {
      console.log("Profile creation error:", profileError);
    }
  }

  return {
    message: "Account created! Please check your email to verify your account.",
    success: true,
  };
}

export async function login(
  prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  console.log("Login server action started...");
  const supabase = await createClient();

  const validatedFields = loginSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return { message: "Invalid email or password.", success: false };
  }

  const { email, password, role: attemptedRole } = validatedFields.data;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.log("Supabase Auth Error:", error.message);
    return {
      message: "Could not authenticate user. Please check your credentials.",
      success: false,
    };
  }

  const userId = data?.user?.id;
  if (!userId) {
    return { message: "User not found after login.", success: false };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  if (profileError) {
    console.log("Profile fetch error:", profileError);
    return { message: "Error fetching user profile.", success: false };
  }

  if (!profile) {
    return {
      message: "User profile not found. Contact support.",
      success: false,
    };
  }

  console.log("User's actual role:", profile.role);
  console.log("Attempted login role:", attemptedRole);

  // Role validation
  if (attemptedRole === "admin" && profile.role !== "admin") {
    return {
      message: "Access denied. You don't have admin privileges.",
      success: false,
    };
  }

  if (attemptedRole === "patient" && profile.role !== "patient") {
    return {
      message:
        "This account has different privileges. Please use the appropriate login.",
      success: false,
    };
  }

  if (attemptedRole === "doctor" && profile.role !== "doctor") {
    return {
      message: "Access denied. You don't have doctor privileges.",
      success: false,
    };
  }

  if (attemptedRole === "pharmacist" && profile.role !== "pharmacist") {
    return {
      message: "Access denied. You don't have pharmacist privileges.",
      success: false,
    };
  }

  if (attemptedRole === "driver" && profile.role !== "driver") {
    return {
      message: "Access denied. You don't have driver privileges.",
      success: false,
    };
  }

  // Role-based redirects
  if (profile.role === "admin") {
    redirect("/dashboard");
  } else if (profile.role === "patient") {
    redirect("/ambulance-map");
  } else if (profile.role === "doctor") {
    redirect("/doctor-dashboard");
  } else if (profile.role === "pharmacist") {
    redirect("/pharmacist-dashboard");
  } else if (profile.role === "driver") {
    redirect("/driver");
  } else {
    return { message: "Invalid user role. Contact support.", success: false };
  }
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
