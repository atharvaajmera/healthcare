"use client";

import LoginForm from "@/components/auth/login-form";
import { login } from "@/actions/auth";
import { useActionState } from "react";
import Link from "next/link";
import { useState } from "react";

const initialState = {
  message: "",
  success: false,
  isError: false, 
};

export default function LoginPage() {
  const [formState, formAction] = useActionState(login, initialState);
  const [activeTab, setActiveTab] = useState("patient");

  return (
    <div className="w-full max-w-md rounded-xl border-black border-3 bg-white p-6 ">
      <h1 className="mb-6 text-2xl font-semibold text-center">Login</h1>
      <LoginForm
        action={formAction}
        state={formState}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <span className="text-sm text-gray-600 mr-2">New Here?</span>
      <Link
        href="/signup"
        className="inline-flex items-center rounded-2xl bg-gray-600 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 mt-4"
      >
        Create account
      </Link>
      {activeTab === "admin" && (
        <span className="text-sm text-gray-600 mr-2 mt-4 block">
          Contact the administrator for credentials.
        </span>
      )}
    </div>
  );
}
