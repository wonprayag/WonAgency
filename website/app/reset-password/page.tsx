"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Eye, EyeOff, CheckCircle2, ShieldAlert, RefreshCw, Lock, ArrowLeft } from "lucide-react";
import { authApi } from "../../services/api";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = (searchParams.get("token") || "").trim();
  const email = (searchParams.get("email") || "").trim().toLowerCase();

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");

  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token || !email) {
      setTokenValid(false);
      setTokenError("This password reset link is incomplete or invalid.");
      setChecking(false);
      return;
    }

    authApi
      .verifyResetToken(email, token)
      .then((res) => {
        if (!active) return;
        if (res.valid) {
          setTokenValid(true);
          setUserName(res.name || "");
        } else {
          setTokenValid(false);
          setTokenError(res.message || "This password reset link has expired or has already been used.");
        }
      })
      .catch(() => {
        if (!active) return;
        setTokenValid(false);
        setTokenError("Unable to verify reset link. Please request a new password reset.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [email, token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (newPass.length < 6) {
      setSubmitError("New password must be at least 6 characters.");
      return;
    }
    if (newPass !== confirmPass) {
      setSubmitError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.resetPassword(email, token, newPass);
      setSuccessMsg(res.message || "Password updated successfully. You can now log in.");
      setTokenValid(false);
      setTimeout(() => {
        router.push("/login");
      }, 2500);
    } catch (err: any) {
      const msg = err?.message || "Failed to reset password.";
      setSubmitError(msg);
      if (msg.toLowerCase().includes("used") || msg.toLowerCase().includes("expired")) {
        setTokenValid(false);
        setTokenError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8FD] bg-gradient-to-br from-[#F5FAFF] via-[#EAF4FF]/50 to-[#F8FBFF] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E2EEFC] shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <img src="/won-logo.png" alt="WON Originals" className="h-7 w-auto object-contain" />
          <span className="text-[11px] font-semibold text-slate-500">Password Reset</span>
        </div>

        <div className="p-6 sm:p-8">
          {checking ? (
            <div className="py-10 text-center space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-[#087FC4] mx-auto" />
              <p className="text-xs text-slate-500">Verifying your reset link...</p>
            </div>
          ) : successMsg ? (
            <div className="space-y-5 text-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg font-bold text-slate-900">Password Updated</h1>
                <p className="text-xs text-slate-600 leading-relaxed">{successMsg}</p>
              </div>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#087FC4] hover:bg-[#0868AE] text-white text-sm font-semibold rounded-xl transition-colors"
              >
                Continue to Login
              </Link>
            </div>
          ) : !tokenValid ? (
            <div className="space-y-5 text-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6 text-rose-600" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg font-bold text-slate-900">Reset Link Expired or Used</h1>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {tokenError || "This password reset link is invalid, expired, or has already been used."}
                </p>
              </div>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#087FC4]">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Set New Password</span>
                </div>
                <h1 className="text-xl font-bold text-slate-900">
                  {userName ? `Hi ${userName}, choose a new password` : "Choose a new password"}
                </h1>
                <p className="text-xs text-slate-500">
                  Resetting password for <span className="font-medium text-slate-700">{email}</span>
                </p>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {submitError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">New Password</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3.5 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#087FC4]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Confirm New Password</label>
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#087FC4]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#087FC4] hover:bg-[#0868AE] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {submitting ? "Updating Password..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F8FD] flex items-center justify-center p-4">
          <RefreshCw className="w-6 h-6 animate-spin text-[#087FC4]" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
