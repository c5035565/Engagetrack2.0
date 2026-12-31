import { useEffect, useState } from "react";
import { fetchApi } from "../../api/client";

type DigestFrequency = "Immediate" | "Daily" | "Weekly";

type UserProfile = {
  id: number;
  email: string;
  fullName: string;
  role: "Student" | "Lecturer" | "Admin";
  githubUsername: string | null;
  digestFrequency: DigestFrequency;
  createdAt: string;
};

export function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [githubUsername, setGithubUsername] = useState("");
  const [digestFrequency, setDigestFrequency] = useState<DigestFrequency>("Daily");
  const [loading, setLoading] = useState(true);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await fetchApi<UserProfile>("/api/profile");
        setProfile(data);
        setFullName(data.fullName);
        setGithubUsername(data.githubUsername ?? "");
        setDigestFrequency(data.digestFrequency);
      } catch (err) {
        setProfileErr(err instanceof Error ? err.message : "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);

    try {
      const updated = await fetchApi<UserProfile>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          fullName: fullName.trim(),
          githubUsername: githubUsername.trim() === "" ? null : githubUsername.trim(),
          digestFrequency,
        }),
      });
      setProfile(updated);
      setGithubUsername(updated.githubUsername ?? "");
      setProfileMsg("Profile updated.");
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Failed to update profile.");
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);

    if (newPassword !== confirmPassword) {
      setPwErr("New passwords do not match.");
      return;
    }

    try {
      await fetchApi<{ message: string }>("/api/profile/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPwMsg("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : "Failed to update password.");
    }
  }

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <section className="profile-page">
      <div className="auth-card">
        <h2 className="auth-title">Profile & Preferences</h2>
        {profile && (
          <p className="auth-subtitle">
            {profile.email} &middot; {profile.role}
          </p>
        )}

        <form className="auth-form" onSubmit={handleSaveProfile}>
          <label className="auth-label">
            Display name
            <input
              type="text"
              className="auth-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              minLength={2}
              maxLength={100}
            />
          </label>

          <label className="auth-label">
            GitHub username
            <input
              type="text"
              className="auth-input"
              placeholder="e.g. octocat"
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              maxLength={39}
            />
          </label>

          <label className="auth-label">
            Email digest frequency
            <select
              className="auth-input"
              value={digestFrequency}
              onChange={(e) => setDigestFrequency(e.target.value as DigestFrequency)}
            >
              <option value="Immediate">Immediate</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
            </select>
          </label>

          <button type="submit" className="auth-button">
            Save profile
          </button>
        </form>

        {profileErr && <p className="auth-error">{profileErr}</p>}
        {profileMsg && <p className="auth-success">{profileMsg}</p>}
      </div>

      <div className="auth-card" style={{ marginTop: "1.5rem" }}>
        <h2 className="auth-title">Change Password</h2>

        <form className="auth-form" onSubmit={handleChangePassword}>
          <label className="auth-label">
            Current password
            <input
              type="password"
              className="auth-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </label>

          <label className="auth-label">
            New password
            <input
              type="password"
              className="auth-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
            />
          </label>

          <label className="auth-label">
            Confirm new password
            <input
              type="password"
              className="auth-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
            />
          </label>

          <button type="submit" className="auth-button">
            Update password
          </button>
        </form>

        {pwErr && <p className="auth-error">{pwErr}</p>}
        {pwMsg && <p className="auth-success">{pwMsg}</p>}
      </div>
    </section>
  );
}