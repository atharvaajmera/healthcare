"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Menu, Bell, ChevronDown, X } from "lucide-react";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-sky-600 to-indigo-600/90 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-lg  flex-shrink-0 shadow-sm">
                <Image src="/phc-logo.jpg" alt="PHC logo" fill sizes="40px" className="object-cover" />
              </div>
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-white font-semibold text-lg tracking-tight">HealthConnect</span>

              </div>
            </Link>
          </div>


          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2 text-white/95 hover:bg-white/10 border border-transparent hover:border-white/20"
                    aria-label="Utilities"
                  >
                    <Menu className="h-4 w-4" />
                    <span className="hidden sm:inline">Utilities</span>
                    <ChevronDown className="h-4 w-4 opacity-90" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href="/ambulance-map">Ambulance Map</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/doctor-availability">Doctors</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/receipt">Receipt</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <button
                aria-label="Notifications"
                className="relative p-2 rounded-md hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <Bell className="h-5 w-5 text-white/95" />
                <span className="absolute top-1 right-1 inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="flex items-center gap-2 rounded-full px-2 py-1 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                    aria-label="Open profile menu"
                  >
                    <div className="relative">
                      <Avatar>
                        <AvatarImage  />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
                    </div>

                    <div className="hidden sm:flex flex-col items-start leading-tight">
                      <span className="text-white text-sm font-medium">User</span>
                      <span className="text-white/75 text-xs">Admin</span>
                    </div>

                    <ChevronDown className="h-4 w-4 text-white/90" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href="/profile">Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings">Settings</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/appointments">My Appointments</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/auth/login">Log out</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Mobile menu toggle */}
            <div className="sm:hidden">
              <button
                onClick={() => setMobileOpen((s) => !s)}
                aria-label="Toggle menu"
                className="inline-flex items-center justify-center rounded-md p-2 text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile panel */}
      {mobileOpen && (
        <nav className="sm:hidden bg-sky-600/95 border-t border-white/10">
          <div className="px-4 py-3 flex flex-col gap-2">
            <Link href="/ambulance-map" className="block px-3 py-2 rounded-md text-white hover:bg-white/10">
              Ambulance Map
            </Link>
            <Link href="/doctor-availability" className="block px-3 py-2 rounded-md text-white hover:bg-white/10">
              Doctors
            </Link>
            <Link href="/receipt" className="block px-3 py-2 rounded-md text-white hover:bg-white/10">
              Receipt
            </Link>

            <div className="mt-2 border-t border-white/10 pt-2">
              <Link href="/profile" className="block px-3 py-2 rounded-md text-white hover:bg-white/10">
                Profile
              </Link>
              <Link href="/settings" className="block px-3 py-2 rounded-md text-white hover:bg-white/10">
                Settings
              </Link>
              <Link href="/auth/login" className="block px-3 py-2 rounded-md text-white hover:bg-white/10">
                Log out
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
