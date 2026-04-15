"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  department: string;
  accountStatus: string;
};

export default function UserManagement() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isAdmin = session?.user?.role === "ADMIN";

  useEffect(() => {
    if (isAdmin) fetchUsers();
  }, [isAdmin]);

  async function fetchUsers() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/users", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      setUsers(await res.json());
    } catch (err) {
      setError("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }

  function openForm(user?: User) {
    setSelectedUser(user || null);
    setForm(user ? { ...user } : {});
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setSelectedUser(null);
    setForm({});
    setError(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const method = selectedUser ? "PATCH" : "POST";
      const url = selectedUser ? `/api/users/${selectedUser.id}` : "/api/users";
      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Save failed");
      fetchUsers();
      closeForm();
    } catch (err) {
      setError("Save failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this user?")) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Delete failed");
      fetchUsers();
    } catch (err) {
      setError("Delete failed");
    } finally {
      setLoading(false);
    }
  }

  if (!isAdmin) {
    return <div className="max-w-2xl mx-auto mt-8 text-center text-red-500">Access denied. Admins only.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <h2 className="text-3xl font-bold mb-6 text-center">User Management</h2>
      <button
        className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        onClick={() => openForm()}
      >
        Add User
      </button>
      {error && <div className="text-red-500 mb-4">{error}</div>}
      <table className="w-full border mb-8">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Email</th>
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Department</th>
            <th className="p-2">Status</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t">
              <td className="p-2">{user.email}</td>
              <td className="p-2">{user.firstName} {user.lastName}</td>
              <td className="p-2">{user.role}</td>
              <td className="p-2">{user.department}</td>
              <td className="p-2">{user.accountStatus}</td>
              <td className="p-2">
                <button
                  className="px-2 py-1 bg-yellow-400 text-black rounded mr-2"
                  onClick={() => openForm(user)}
                >Edit</button>
                <button
                  className="px-2 py-1 bg-red-500 text-white rounded"
                  onClick={() => handleDelete(user.id)}
                >Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <form
            onSubmit={handleSave}
            className="bg-white p-6 rounded shadow-md w-full max-w-md relative"
          >
            <button
              type="button"
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
              onClick={closeForm}
            >✕</button>
            <h3 className="text-xl font-bold mb-4">{selectedUser ? "Edit User" : "Add User"}</h3>
            <div className="mb-3">
              <label className="block mb-1">Email</label>
              <input
                type="email"
                value={form.email || ""}
                onChange={e => setForm((f: any) => ({ ...f, email: e.target.value }))}
                className="w-full border px-3 py-2 rounded"
                required
                disabled={!!selectedUser}
              />
            </div>
            <div className="mb-3">
              <label className="block mb-1">First Name</label>
              <input
                type="text"
                value={form.firstName || ""}
                onChange={e => setForm((f: any) => ({ ...f, firstName: e.target.value }))}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block mb-1">Last Name</label>
              <input
                type="text"
                value={form.lastName || ""}
                onChange={e => setForm((f: any) => ({ ...f, lastName: e.target.value }))}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block mb-1" htmlFor="role-select">Role</label>
              <select
                id="role-select"
                value={form.role || "USER"}
                onChange={e => setForm((f: any) => ({ ...f, role: e.target.value }))}
                className="w-full border px-3 py-2 rounded"
                required
                title="Select user role"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="USER">USER</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="block mb-1">Department</label>
              <input
                type="text"
                value={form.department || ""}
                onChange={e => setForm((f: any) => ({ ...f, department: e.target.value }))}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block mb-1" htmlFor="status-select">Status</label>
              <select
                id="status-select"
                value={form.accountStatus || "ACTIVE"}
                onChange={e => setForm((f: any) => ({ ...f, accountStatus: e.target.value }))}
                className="w-full border px-3 py-2 rounded"
                required
                title="Select account status"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
                <option value="DISABLED">DISABLED</option>
              </select>
            </div>
            {!selectedUser && (
              <div className="mb-3">
                <label className="block mb-1">Password</label>
                <input
                  type="password"
                  value={form.password || ""}
                  onChange={e => setForm((f: any) => ({ ...f, password: e.target.value }))}
                  className="w-full border px-3 py-2 rounded"
                  required
                />
              </div>
            )}
            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
