"use client";
import LoginPage from "./(auth)/login/page";
import Image from "next/image";
const Logo="/phc-logo.jpg";

const CurrentYear = new Date().getFullYear();

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px]  items-center justify-items-center min-h-screen p-8 pb-20 gap-0 sm:p-0 bg-[#ccffff]">
      <main className="flex flex-col gap-[32px] row-start-2 items-stretch sm:items-start">
        <Image src={Logo} alt="PHC Logo" width={50} height={50} className="mx-auto" />
        <h1 className="text-3xl font-bold text-center ">Welcome to HealthConnect</h1>
        <LoginPage />
        <footer className="mt-auto flex justify-center w-full">
        <p className="text-sm text-gray-600">
          © {CurrentYear} Atharva Ajmera. All rights reserved.
        </p>
      </footer>
      </main>
      
      </div>
  );
}
