import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import BackButton from "@/components/BackButton";

export default async function ActivityPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="p-8">
      <BackButton />
      <h1 className="text-2xl font-bold mb-4">Activity</h1>
      <p className="text-gray-600">This section can be used to show recent user/activity data (coming soon).</p>
    </div>
  );
}
