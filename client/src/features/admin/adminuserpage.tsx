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

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");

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
        `Created ${role} account for ${email}. A setup email link has been dispatched.`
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

  function startEdit(user: AdminUser) {
    setError(null);
    setEditingId(user.id);
    setEditingName(user.fullName);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingName("");
  }

  async function handleSaveName(userId: number) {
    const trimmed = editingName.trim();
    if (trimmed.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    setError(null);
    try {
      await fetchApi<AdminUser>(`/api/admin/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify({ fullName: trimmed }),
      });
      setEditingId(null);
      setEditingName("");
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to rename user.");
    }
  }

  async function handleDelete(user: AdminUser) {
    const confirmed = window.confirm(
      `Permanently delete ${user.fullName} (${user.email})? This cannot be undone.`
    );
    if (!confirmed) return;

    setError(null);
    setMessage(null);
    try {
      await fetchApi<void>(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });
      setMessage(`Deleted ${user.fullName} (${user.email}).`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user.");
    }
  }

  return (
    <section className="admin-users-page">
      <div className="auth-card">
        <h2 className="auth-title">Create User Account</h2>
        <p className="auth-subtitle">
          New users receive no default password and set theirs via the setup email link.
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
                  <td>
                    {editingId === u.id ? (
                      <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                        />
                        <button type="button" onClick={() => void handleSaveName(u.id)}>
                          Save
                        </button>
                        <button type="button" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      u.fullName
                    )}
                  </td>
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
                  <td style={{ display: "flex", gap: "0.4rem" }}>
                    {editingId !== u.id && (
                      <button type="button" onClick={() => startEdit(u)}>
                        Edit
                      </button>
                    )}
                    <button type="button" onClick={() => void handleToggleActive(u)}>
                      {u.isActive ? "Deactivate" : "Reactivate"}
                    </button>
                    <button type="button" onClick={() => void handleDelete(u)}>
                      Delete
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