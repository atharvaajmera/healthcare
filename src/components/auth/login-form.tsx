"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface LoginFormState {
  message?: string;
  success?: boolean;
}

type LoginFormProps = {
  action: (formData: FormData) => void;
  state: LoginFormState;
  activeTab: string;
  setActiveTab: (tab: string) => void;
};

export default function LoginForm({ action, state, activeTab, setActiveTab }: LoginFormProps) {
  return (
    <Tabs
      defaultValue={activeTab}
      value={activeTab}
      onValueChange={setActiveTab}
      className="w-full max-w-md mx-auto"
    >
      <TabsList className="grid w-full grid-cols-4 gap-1">
        <TabsTrigger
          value="patient"
          className="px-3 py-2 text-sm text-gray-700 hover:text-gray-900
                     data-[state=active]:bg-[#0077b6] data-[state=active]:text-white data-[state=active]:shadow"
        >
          Patient
        </TabsTrigger>
        <TabsTrigger
          value="doctor"
          className="px-3 py-2 text-sm text-gray-700 hover:text-gray-900
                     data-[state=active]:bg-[#4361ee] data-[state=active]:text-white data-[state=active]:shadow"
        >
          Doctor
        </TabsTrigger>
        <TabsTrigger
          value="pharmacist"
          className="px-3 py-2 text-sm text-gray-700 hover:text-gray-900
                     data-[state=active]:bg-[#7209b7] data-[state=active]:text-white data-[state=active]:shadow"
        >
          Pharmacist
        </TabsTrigger>
        <TabsTrigger
          value="admin"
          className="px-3 py-2 text-sm text-gray-700 hover:text-gray-900
                     data-[state=active]:bg-[#02c39a] data-[state=active]:text-white data-[state=active]:shadow"
        >
          Admin
        </TabsTrigger>
      </TabsList>

      <TabsContent
        value="patient"
        className="border- border-[#0077b6] rounded-xl mt-2"
      >
        <Card className="">
          <CardHeader>
            <CardTitle>Patient Login</CardTitle>
            <CardDescription>
              Patients can log into their accounts here.
            </CardDescription>
          </CardHeader>

          <form action={action}>
            <CardContent className="grid gap-3">
              <input type="hidden" name="role" value="patient" />
              <label htmlFor="patient-email">Email</label>
              <input
                id="patient-email"
                type="email"
                name="email"
                required
                placeholder="Enter your email"
                className="border rounded p-2"
              />

              <label htmlFor="patient-password">Password</label>
              <input
                id="patient-password"
                type="password"
                name="password"
                required
                placeholder="Enter your password"
                className="border rounded p-2"
              />
            </CardContent>

            <CardFooter>
              <button
                type="submit"
                className="bg-[#023e8a] cursor-pointer text-white px-4 py-2 hover:bg-[#03045e] rounded mt-4"
              >
                Log In
              </button>
              {state?.message && (
                <p
                  className={`mt-2 text-sm ${state.success ? "text-green-600" : "text-red-600"
                    }`}
                >
                  {state.message}
                </p>
              )}
            </CardFooter>
          </form>
        </Card>
      </TabsContent>

      <TabsContent
        value="doctor"
        className="border- border-[#4361ee] rounded-xl mt-2"
      >
        <Card className="">
          <CardHeader>
            <CardTitle>Doctor Login</CardTitle>
            <CardDescription>
              Doctors can log into their accounts here.
            </CardDescription>
          </CardHeader>

          <form action={action}>
            <CardContent className="grid gap-3">
              <input type="hidden" name="role" value="doctor" />
              <label htmlFor="doctor-email">Email</label>
              <input
                id="doctor-email"
                type="email"
                name="email"
                required
                placeholder="Enter your email"
                className="border rounded p-2"
              />

              <label htmlFor="doctor-password">Password</label>
              <input
                id="doctor-password"
                type="password"
                name="password"
                required
                placeholder="Enter your password"
                className="border rounded p-2"
              />
            </CardContent>

            <CardFooter>
              <button
                type="submit"
                className="bg-[#4361ee] cursor-pointer text-white px-4 py-2 hover:bg-[#3730a3] rounded mt-4"
              >
                Log In
              </button>
              {state?.message && (
                <p
                  className={`mt-2 text-sm ${state.success ? "text-green-600" : "text-red-600"
                    }`}
                >
                  {state.message}
                </p>
              )}
            </CardFooter>
          </form>
        </Card>
      </TabsContent>

      <TabsContent
        value="pharmacist"
        className="border- border-[#7209b7] rounded-xl mt-2"
      >
        <Card className="">
          <CardHeader>
            <CardTitle>Pharmacist Login</CardTitle>
            <CardDescription>
              Pharmacists can log into their accounts here.
            </CardDescription>
          </CardHeader>

          <form action={action}>
            <CardContent className="grid gap-3">
              <input type="hidden" name="role" value="pharmacist" />
              <label htmlFor="pharmacist-email">Email</label>
              <input
                id="pharmacist-email"
                type="email"
                name="email"
                required
                placeholder="Enter your email"
                className="border rounded p-2"
              />

              <label htmlFor="pharmacist-password">Password</label>
              <input
                id="pharmacist-password"
                type="password"
                name="password"
                required
                placeholder="Enter your password"
                className="border rounded p-2"
              />
            </CardContent>

            <CardFooter>
              <button
                type="submit"
                className="bg-[#7209b7] cursor-pointer text-white px-4 py-2 hover:bg-[#5a189a] rounded mt-4"
              >
                Log In
              </button>
              {state?.message && (
                <p
                  className={`mt-2 text-sm ${state.success ? "text-green-600" : "text-red-600"
                    }`}
                >
                  {state.message}
                </p>
              )}
            </CardFooter>
          </form>
        </Card>
      </TabsContent>

      <TabsContent
        value="admin"
        className="border rounded-xl mt-2"
      >
        <Card>
          <CardHeader>
            <CardTitle>Admin Login</CardTitle>
            <CardDescription>
              Admin users can log into their accounts here.
            </CardDescription>
          </CardHeader>

          <form action={action}>
            <CardContent className="grid gap-3 ">
              <input type="hidden" name="role" value="admin" />
              <label htmlFor="admin-email">Email</label>
              <input
                id="admin-email"
                type="email"
                name="email"
                required
                placeholder="Enter your email"
                className="border rounded p-2"
              />

              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                name="password"
                required
                placeholder="Enter your password"
                className="border rounded p-2"
              />
            </CardContent>

            <CardFooter>
              <button
                type="submit"
                className="bg-[#029777] cursor-pointer text-white px-4 py-2 hover:bg-[#027e63] rounded mt-4"
              >
                Log In
              </button>
              {state?.message && (
                <p
                  className={`mt-2 text-sm ${state.success ? "text-green-600" : "text-red-600"
                    }`}
                >
                  {state.message}
                </p>
              )}
            </CardFooter>
          </form>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
