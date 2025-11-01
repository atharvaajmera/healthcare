"use client";

import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type SignUpFormProps = {
  action: (formData: FormData) => void;
  state: {
    message?: string;
    success?: boolean;
    isError?: boolean; // Add this property to track error state
  };
};

export default function SignUpForm({ state, action }: SignUpFormProps) {
  const PASSWORD_PATTERN =
    "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^\\w\\s]).{8,}$";

  if (state.success) {
    return (
      <div className="success-card">
        <h2>Your account has been succesfully created, check your email for verification.</h2>
        {/* <p>{state.message}</p> */}
      </div>
    );
  }

  return (
    <Tabs defaultValue="patient" className="w-full max-w-md mx-auto">
      {/* <TabsList className="grid w-full grid-cols-1">
        <TabsTrigger value="patient" className="data-[state=active]:bg-[#0077b6] data-[state=active]:text-white data-[state=active]:shadow ">Patient</TabsTrigger>
        {/* <TabsTrigger value="admin" className="data-[state=active]:bg-[#02c39a] data-[state=active]:text-white data-[state=active]:shadow">Admin</TabsTrigger> 
      </TabsList> */}

      <TabsContent
        value="patient"
        className="flex items-center justify-center "
      >
        <Card
          // className="shadow-lg rounded-xl bg-[radial-gradient(circle,_#e0f2fe_0%,_#bfdbfe_50%,_#4da6ff_100%)]"
        >
          <CardHeader>
            <CardTitle className="font-bold">Patient Sign Up</CardTitle>
            <CardDescription className="text-base">
              Patients can create their accounts here.
            </CardDescription>
          </CardHeader>
          <form action={action}>
            <CardContent className="grid gap-3">
              <input
                type="hidden"
                name="role"
                value="patient"
                className="border-2 border-[#0077b6] rounded-lg p-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00b4d8] focus:border-[#00b4d8] transition"
              />
              <label htmlFor="patient-name">Name</label>
              <input
                id="patient-name"
                type="text"
                name="name"
                required
                placeholder="Enter your name"
                className="border rounded p-2"
              />

              <label htmlFor="patient-email">Email</label>
              <input
                id="patient-email"
                type="email"
                name="email"
                required
                placeholder="Enter your email"
                className="border-[#0077b6] rounded-lg p-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00b4d8] focus:border-[#00b4d8] transition"
              />

              <label htmlFor="patient-password">Password</label>
              <input
                id="patient-password"
                type="password"
                name="password"
                required
                minLength={8}
                pattern={PASSWORD_PATTERN}
                title="Min 8 chars, include upper, lower, number, and special character"
                aria-describedby="patient-password-help"
                placeholder="Set a strong password"
                className="border rounded p-2"
              />

              <p className="text-gray-500">
                Minimum 8 charcaters, include upper, lower case and special
                characters
              </p>
            </CardContent>
            <CardFooter>
              <button
                type="submit"
                className="bg-[#023e8a] cursor-pointer text-white px-4 py-2 hover:bg-[#03045e] rounded mt-4"
              >
                Sign Up
              </button>
              {state?.message && (
                <p
                  className={state.isError ? "text-red-500" : "text-green-600"}
                >
                  {state.message}
                </p>
              )}
            </CardFooter>
          </form>
        </Card>
      </TabsContent>

      {/* <TabsContent value="admin" className="border-3 border-[#00b4d8] rounded-xl mt-2">
        <Card>
          <CardHeader>
            <CardTitle>Admin Sign Up</CardTitle>
            <CardDescription>
              Admin users can create their accounts here.
            </CardDescription>
          </CardHeader>
          <form action={action}>
            <CardContent className="grid gap-3">
              <input type="hidden" name="role" value="admin" />
              <label htmlFor="admin-name">Name</label>
              <input
                id="admin-name"
                type="text"
                name="name"
                required
                placeholder="Enter your name"
                className="border rounded p-2"
              />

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
                minLength={8}
                pattern={PASSWORD_PATTERN}
                title="Min 8 chars, include upper, lower, number, and special character"
                aria-describedby="admin-password-help"
                placeholder="Set a strong password"
                className="border rounded p-2"
              />
              <p className="text-gray-500">Minimum 8 charcaters, include upper, lower case and special characters</p>
            </CardContent>
            <CardFooter>
              <button
                type="submit"
                className="bg-[#03045e] text-white px-4 py-2 rounded mt-4 cursor-pointer" 
              >
                Sign Up
              </button>
              {state?.message && (
                <p
                  className={state.isError ? "text-red-500" : "text-green-600"}
                >
                  {state.message}
                </p>
              )}
            </CardFooter>
          </form>
        </Card>
      </TabsContent> */}
    </Tabs>
  );
}
