"use client";

import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";

import Image from "next/image";
//import logo from "C:/Users/Atharva/OneDrive/Desktop/WebD/healthcare/public/phc-logo.jpg"; // Adjust the path as necessary

export default function Navbar() {
  return (
    <div className="border-b">
      <div className=" max-w-7xl mx-auto flex items-center justify-center ml-auto px-4 h-16">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <Image src="/phc-logo.jpg" alt="Logo" width={40} height={40} />
          <h1 className="text-xl font-bold text-center">PHC-Healthcare</h1>
        </div>

        {/* Menu */}
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link
                  href="/driver"
                  className="hover:text-red-600"
                  title="Open this link in another tab"
                >
                  Driver
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger className="">
                Utilities
              </NavigationMenuTrigger>
              <NavigationMenuContent className="p-0 min-w-[200px] rounded-lg shadow-lg bg-white">
                <div className="flex flex-col">
                  <NavigationMenuLink asChild>
                    <Link
                      href="/admin-ambulance"
                      className="px-4 py-2 hover:bg-blue-50 rounded transition"
                    >
                      Ambulance Map
                    </Link>
                  </NavigationMenuLink>
                  <NavigationMenuLink asChild>
                    <Link
                      href="/doctor-schedule"
                      className="px-4 py-2 hover:bg-blue-50 rounded transition"
                    >
                      Doctor Schedule
                    </Link>
                  </NavigationMenuLink>
                  <NavigationMenuLink asChild>
                    <Link
                      href="/upload-receipt"
                      className="px-4 py-2 hover:bg-blue-50 rounded transition"
                    >
                      Upload Receipt
                    </Link>
                  </NavigationMenuLink>
                  {/* <NavigationMenuLink asChild>
                    <Link
                      href="/driver-management"
                      className="px-4 py-2 hover:bg-blue-50 rounded transition"
                    >
                      Drivers
                    </Link>
                  </NavigationMenuLink> */}
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link href="/auth/login">Logout</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </div>
  );
}
