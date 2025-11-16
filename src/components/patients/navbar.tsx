"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Menu, Ambulance, Stethoscope, Receipt } from "lucide-react";
import { logout } from "@/actions/auth";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userName, setUserName] = useState<string>("");
  const [supabase] = useState(() => createClient());

  useEffect(() => {
    fetchUserName();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUserName = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', session.user.id)
          .single();
        
        if (profile?.name) {
          setUserName(profile.name);
        }
      }
    } catch (error) {
      console.error("Error fetching user name:", error);
    }
  };

  const handleLogout = async () => {
      await logout();
    };

  const getInitials = (name: string): string => {
    if (!name) return "P";
    const nameParts = name.trim().split(" ");
    if (nameParts.length >= 2) {
      return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md">
      <div className="max-w-full px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo - Extreme Left */}
          <div className="flex items-center gap-3">
            <Image src="/phc-logo.jpg" alt="Logo" width={40} height={40} className="" />
            <h1 className="text-xl font-bold text-white hidden sm:block">HealthConnect</h1>
          </div>

          {/* Desktop Navigation - Center */}
          <nav className="hidden md:flex items-center gap-4 absolute left-1/2 transform -translate-x-1/2">
            <Link
              href="/ambulance-map"
              className="flex items-center gap-2 px-3 py-2 rounded-md text-white hover:bg-white/10 transition-colors"
            >
              <Ambulance className="h-4 w-4" />
              Ambulance
            </Link>
            <Link
              href="/doctor-availability"
              className="flex items-center gap-2 px-3 py-2 rounded-md text-white hover:bg-white/10 transition-colors"
            >
              <Stethoscope className="h-4 w-4" />
              Doctors
            </Link>
            <Link
              href="/receipt"
              className="flex items-center gap-2 px-3 py-2 rounded-md text-white hover:bg-white/10 transition-colors"
            >
              <Receipt className="h-4 w-4" />
              Receipt
            </Link>
          </nav>

          {/* Avatar & Mobile Menu - Extreme Right */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-white hover:bg-white/10"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2">
                  <Avatar>
                    <AvatarFallback className="bg-white text-blue-600 font-semibold">
                      {getInitials(userName)}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {userName && (
                  <>
                    <div className="px-2 py-1.5 text-sm font-semibold">{userName}</div>
                    <DropdownMenuSeparator />
                  </>
                )}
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
                <DropdownMenuItem onClick={handleLogout}>
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden bg-blue-600/95 border-t border-white/10">
          <div className="px-4 py-3 flex flex-col gap-2">
            <Link 
              href="/ambulance-map" 
              className="flex items-center gap-2 px-3 py-2 rounded-md text-white hover:bg-white/10" 
              onClick={() => setMobileOpen(false)}
            >
              <Ambulance className="h-4 w-4" />
              Ambulance
            </Link>
            <Link 
              href="/doctor-availability" 
              className="flex items-center gap-2 px-3 py-2 rounded-md text-white hover:bg-white/10" 
              onClick={() => setMobileOpen(false)}
            >
              <Stethoscope className="h-4 w-4" />
              Doctors
            </Link>
            <Link 
              href="/receipt" 
              className="flex items-center gap-2 px-3 py-2 rounded-md text-white hover:bg-white/10" 
              onClick={() => setMobileOpen(false)}
            >
              <Receipt className="h-4 w-4" />
              Receipt
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}