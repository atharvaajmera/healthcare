"use client";

import SignUpForm from "@/components/auth/signup-form";
import { signup } from "@/actions/auth";
import { useActionState } from "react";
import Link from "next/link";
import Image from "next/image";

const Logo = "/phc-logo.jpg";

const initialState = {
  message: "",
  success: false,
  isError: false, 
};

export default function SignUpPage() {
  const [formState, formAction] = useActionState(signup, initialState);
  
  return (
    <div className="font-sans items-center justify-items-center min-h-screen ">
      <Image src={Logo} alt="PHC Logo" width={50} height={50} className="mx-auto mt-5" />
      <h1 className="text-3xl font-bold text-center mt-5">Welcome to HealthConnect</h1>
      <div className="w-full max-w-md rounded-xl border-[#0e5a69] border-3  bg-white p-6 shadow-lg mt-10">
        <h1 className="mb-6 text-2xl font-semibold text-center">Sign Up</h1>
        <SignUpForm action={formAction} state={formState} />
        <span className="text-sm text-gray-600 mr-2">Already have an account?</span>
          <Link
            href="/."
            className="inline-flex items-center rounded-2xl bg-gray-600 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 mt-4"
          >
           Log In
          </Link>
          <span className="text-sm text-gray-600 mr-2 mt-4 block">Not a patient? Contact the administrator for credentials.</span>
      </div>
    </div>
  );
}
