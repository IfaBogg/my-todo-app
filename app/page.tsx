// app/page.tsx
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Todo from "@/components/Todo";
import LogoutButton from "@/components/LogoutButton";
import ManageUsersButton from "@/components/ManageUsersButton";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (!session) {
    // server-side redirect — ensures logged out users see sign-in page
    redirect("/signin");
  }

  const isAdmin = session.user?.role === "ADMIN";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex justify-end p-4">
        <LogoutButton />
      </div>
      {isAdmin && (
        <div className="max-w-2xl mx-auto p-4 bg-white rounded-md shadow-md space-y-2">
          <ManageUsersButton />
          <div className="flex space-x-2">
            <a href="/admin/logs" className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">View Logs</a>
            <a href="/admin/activity" className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">View Activity</a>
          </div>
        </div>
      )}
      <h1 className="text-3xl font-bold text-center mb-8">
        {isAdmin ? "Admin Dashboard" : "My Database Todos"}
      </h1>
      <Todo />
    </div>
  );
}