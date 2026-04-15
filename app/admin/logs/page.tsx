import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import LogList from "@/components/LogList";
import BackButton from "@/components/BackButton";

export default async function LogsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN") {
    redirect("/");
  }

  // server-side authorization, client does the fetch/display
  return (
    <div className="p-8">
      <BackButton />
      <h1 className="text-2xl font-bold mb-4">Audit Logs</h1>
      {/* client component loads and renders log entries */}
      {/* eslint-disable-next-line react/no-unknown-property */}
      <LogList />
    </div>
  );
}
