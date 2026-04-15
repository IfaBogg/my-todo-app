"use client";
import { useRouter } from "next/navigation";

export default function ManageUsersButton() {
  const router = useRouter();
  return (
    <button
      onClick={() => router.push("/user-management")}
      className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
    >
      Manage Users
    </button>
  );
}