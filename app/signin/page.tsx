"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    console.log("Submitting sign-in with email:", email);  // Add logging
    const res = await signIn("credentials", {
      redirect: true,  // Change to true to let NextAuth handle redirect
      email,
      password,
      callbackUrl: "/",  // Specify redirect destination
    } as any);
    console.log("Sign-in result:", res);  // Add logging
    // Since redirect is true, this code won't run if successful
    if (res && (res as any).error) {
      setError((res as any).error);
    }
  }

  return (
    <div className="max-w-md mx-auto my-8">
      <BackButton />
      <h2 className="text-2xl font-bold mb-4">Sign in</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Sign in
        </button>
      </form>
      <p className="mt-4 text-center">
        No account? <a href="/register" className="text-blue-500 hover:underline">Register</a>
      </p>
    </div>
  );
}
