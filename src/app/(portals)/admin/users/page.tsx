"use client";

import React, { useState, useEffect, useCallback } from "react";
import { adminApi, AdminUserRecord } from "@/lib/api";
import { MagnifyingGlassIcon } from "@/components/Icons";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [resetTarget, setResetTarget] = useState<AdminUserRecord | null>(null);
  const [newPassword, setNewPassword] = useState("EduSphere@2026");
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    setErrorMsg(null);
    try {
      const list = await adminApi.getUsers();
      setUsers(Array.isArray(list) ? list : []);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not load user directory."
      );
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadUsers());
  }, [loadUsers]);

  const handleToggleStatus = async (user: AdminUserRecord) => {
    setErrorMsg(null);
    setBanner(null);
    try {
      const updated = await adminApi.updateUserStatus(
        user.userId,
        !user.active
      );
      setUsers((prev) =>
        prev.map((u) => (u.userId === updated.userId ? updated : u))
      );
      setBanner(
        `${updated.active ? "Activated" : "Suspended"} account ${updated.email}.`
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not update account status."
      );
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setErrorMsg(null);
    setBanner(null);
    setSubmitting(true);
    try {
      const updated = await adminApi.resetUserPassword(
        resetTarget.userId,
        newPassword.trim() || undefined
      );
      setBanner(`Reset password for ${updated.email}. Prior sessions revoked.`);
      setResetTarget(null);
      setNewPassword("EduSphere@2026");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not reset user password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const activeCount = users.filter((u) => u.active).length;

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            User Accounts &amp; Access Control
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {loaded
              ? `${activeCount} active of ${users.length} institutional accounts`
              : "Loading user directory..."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          className="erp-btn-secondary text-xs font-semibold px-3 py-2"
        >
          Refresh List
        </button>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-panel p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="role-filter" className="font-semibold text-ink-muted">
            Role:
          </label>
          <select
            id="role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs bg-surface-muted border border-line rounded-sm px-2.5 py-1.5 text-ink"
          >
            <option value="ALL">All Roles</option>
            <option value="STUDENT">Student</option>
            <option value="FACULTY">Faculty</option>
            <option value="HOD">HOD</option>
            <option value="ADMIN">Admin</option>
            <option value="ACCOUNTANT">Accountant</option>
            <option value="LIBRARIAN">Librarian</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlassIcon className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
          <input
            aria-label="Search user accounts"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="erp-input text-xs pl-9"
          />
        </div>
      </div>

      <div className="erp-ledger">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="px-4 py-3">User ID</th>
                <th className="px-4 py-3">Name &amp; Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Email Check</th>
                <th className="px-4 py-3 text-center">Account Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    {loaded ? "No user accounts found." : "Loading accounts..."}
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.userId} className="hover:bg-surface-muted">
                    <td className="px-4 py-3 font-mono font-bold text-accent">
                      #{u.userId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{u.name}</div>
                      <div className="text-[11px] font-mono text-ink-muted">
                        {u.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-ink-muted">
                      {u.role}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {u.emailVerified === false ? "Unverified" : "Confirmed"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`erp-stamp ${
                          u.active ? "erp-stamp-ok" : "erp-stamp-err"
                        }`}
                      >
                        {u.active ? "ACTIVE" : "SUSPENDED"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(u)}
                          className="erp-btn-secondary px-2.5 py-1 text-[11px] font-bold"
                        >
                          {u.active ? "Suspend" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setResetTarget(u)}
                          className="erp-btn-primary px-2.5 py-1 text-[11px] font-bold"
                        >
                          Reset Password
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={
          resetTarget
            ? `Reset Password: ${resetTarget.name}`
            : "Reset User Password"
        }
      >
        {resetTarget && (
          <form
            onSubmit={handleResetPassword}
            className="p-5 space-y-4 text-xs"
          >
            <p className="text-ink-muted">
              Set a temporary password for{" "}
              <span className="font-mono font-semibold text-ink">
                {resetTarget.email}
              </span>
              .
            </p>
            <div>
              <label
                htmlFor="admin-temp-password"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Temporary Password
              </label>
              <input
                id="admin-temp-password"
                type="text"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="erp-input font-mono text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="erp-btn-secondary px-4 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="erp-btn-primary px-4 py-2 font-bold disabled:opacity-50"
              >
                {submitting ? "Saving..." : "Confirm Reset"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
