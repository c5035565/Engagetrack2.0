import { useEffect, useState } from "react";
import { fetchApi } from "../../api/client";

type AdminUser = {
  id: number;
  email: string;
  fullName: string;
  role: "Student" | "Lecturer" | "Admin";
  isActive: boolean;
  createdAt: string;
};

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminUser["role"]>("Student");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadUsers() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<AdminUser[]>("/api/admin/users");
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await fetchApi<AdminUser>("/api/admin/users", {
        method: "POST",
        body: JSON.stringify({ fullName, email, role }),
      });
      setMessage(
        `Created ${role} account for ${email}. They can now set a password via Forgot Password.`
      );
      setFullName("");
      setEmail("");
      setRole("Student");
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user.");
    }
  }

  async function handleToggleActive(user: AdminUser) {
    setError(null);
    try {
      await fetchApi<AdminUser>(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user.");
    }
  }

  async function handleRoleChange(user: AdminUser, newRole: AdminUser["role"]) {
    setError(null);
    try {
      await fetchApi<AdminUser>(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to change role.");
    }
  }

  return (
    <section className="admin-users-page">
      <div className="auth-card">
        <h2 className="auth-title">Create User Account</h2>
        <p className="auth-subtitle">
          New users receive no default password and set theirs via the Forgot Password flow.
        </p>

        <form className="auth-form" onSubmit={handleCreate}>
          <label className="auth-label">
            Full name
            <input
              type="text"
              className="auth-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </label>

          <label className="auth-label">
            Email
            <input
              type="email"
              className="auth-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="auth-label">
            Role
            <select
              className="auth-input"
              value={role}
              onChange={(e) => setRole(e.target.value as AdminUser["role"])}
            >
              <option value="Student">Student</option>
              <option value="Lecturer">Lecturer</option>
              <option value="Admin">Admin</option>
            </select>
          </label>

          <button type="submit" className="auth-button">
            Create account
          </button>
        </form>

        {error && <p className="auth-error">{error}</p>}
        {message && <p className="auth-success">{message}</p>}
      </div>

      <div className="auth-card" style={{ marginTop: "1.5rem", maxWidth: "100%" }}>
        <h2 className="auth-title">Manage Accounts</h2>
        {loading ? (
          <p>Loading users...</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) =>
                        void handleRoleChange(u, e.target.value as AdminUser["role"])
                      }
                    >
                      <option value="Student">Student</option>
                      <option value="Lecturer">Lecturer</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </td>
                  <td>{u.isActive ? "Active" : "Deactivated"}</td>
                  <td>
                    <button type="button" onClick={() => void handleToggleActive(u)}>
                      {u.isActive ? "Deactivate" : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}