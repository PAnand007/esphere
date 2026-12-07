"use client";

import React, { useState, useEffect, useCallback } from "react";
import { adminApi, AdminUserRecord } from "@/lib/api";
import { MagnifyingGlassIcon, CheckIcon, XMarkIcon } from "@/components/Icons";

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
      <div className="bg-white p-6 rounded-sm border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            User Accounts &amp; Access Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {loaded
              ? `${activeCount} active of ${users.length} institutional accounts`
              : "Loading user directory..."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          className="text-xs font-semibold px-3 py-2 border border-[#D9D4CA] bg-[#F9F8F5] text-[#141B24] rounded-sm hover:border-[#1B365D] cursor-pointer"
        >
          Refresh List
        </button>
      </div>

      {banner && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-900 rounded-sm text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="bg-white p-4 rounded-sm border border-[#D9D4CA] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="role-filter" className="font-semibold text-slate-600">
            Role:
          </label>
          <select
            id="role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs bg-[#F9F8F5] border border-[#D9D4CA] rounded-sm px-2.5 py-1.5 text-[#141B24]"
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
          <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full text-xs bg-[#F9F8F5] border border-[#D9D4CA] rounded-sm pl-9 pr-3 py-2 text-[#141B24]"
          />
        </div>
      </div>

      <div className="bg-white rounded-sm border border-[#D9D4CA] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">User ID</th>
                <th className="px-4 py-3">Name &amp; Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Email Check</th>
                <th className="px-4 py-3 text-center">Account Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE9E2]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    {loaded ? "No user accounts found." : "Loading accounts..."}
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.userId} className="hover:bg-[#F9F8F5]">
                    <td className="px-4 py-3 font-mono font-bold text-[#1B365D]">
                      #{u.userId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#141B24]">{u.name}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {u.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-700">
                      {u.role}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {u.emailVerified === false ? "Unverified" : "Confirmed"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider ${
                          u.active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {u.active ? "ACTIVE" : "SUSPENDED"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className="px-2.5 py-1 text-[11px] font-bold border border-[#D9D4CA] bg-white text-[#141B24] rounded-sm hover:border-[#1B365D] cursor-pointer"
                        >
                          {u.active ? "Suspend" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setResetTarget(u)}
                          className="px-2.5 py-1 text-[11px] font-bold bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] cursor-pointer"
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

      {resetTarget && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-sm border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-sm font-bold text-[#141B24]">
                Reset Password: {resetTarget.name}
              </h2>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="p-5 space-y-4 text-xs">
              <p className="text-slate-600">
                Set a temporary password for{" "}
                <span className="font-mono font-semibold text-[#141B24]">
                  {resetTarget.email}
                </span>
                .
              </p>
              <div>
                <label
                  htmlFor="admin-temp-password"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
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
                  className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 font-mono text-[#141B24]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#D9D4CA]">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 font-bold bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Saving..." : "Confirm Reset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
