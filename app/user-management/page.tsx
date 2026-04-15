import UserManagement from "@/components/UserManagement";
import BackButton from "@/components/BackButton";

export default function UserManagementPage() {
  return (
    <div className="max-w-3xl mx-auto mt-8">
      <BackButton />
      <UserManagement />
    </div>
  );
}
