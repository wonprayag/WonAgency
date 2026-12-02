"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  ShieldAlert,
  PenTool,
  ArrowLeft,
} from "lucide-react";
import { signatureConsentApi } from "../../services/api";

function SignConsentContent() {
  const searchParams = useSearchParams();
  const token = (searchParams.get("token") || "").trim();

  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState<{
    valid: boolean;
    alreadyResponded?: boolean;
    status?: string;
    message?: string;
    requesterName?: string;
    targetName?: string;
    contextType?: string;
    contextTitle?: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ ok: boolean; status: string; message: string } | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      setInfo({ valid: false, message: "Missing signature approval token." });
      setLoading(false);
      return;
    }
    signatureConsentApi
      .getConsent(token)
      .then((res) => {
        if (active) setInfo(res);
      })
      .catch(() => {
        if (active) setInfo({ valid: false, message: "Unable to verify signature request link." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleDecision = async (decision: "APPROVED" | "DECLINED") => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await signatureConsentApi.respond(token, decision);
      setResultMsg(res);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to record your decision.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8FD] bg-gradient-to-br from-[#F5FAFF] via-[#EAF4FF]/50 to-[#F8FBFF] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E2EEFC] shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <img src="/won-logo.png" alt="WON Originals" className="h-7 w-auto object-contain" />
          <span className="text-[11px] font-semibold text-slate-500">Signature Consent</span>
        </div>

        <div className="p-6 sm:p-8">
          {loading ? (
            <div className="py-10 text-center space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-[#087FC4] mx-auto" />
              <p className="text-xs text-slate-500">Loading signature request...</p>
            </div>
          ) : resultMsg ? (
            <div className="space-y-5 text-center py-4">
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${
                  resultMsg.status === "APPROVED"
                    ? "bg-emerald-50 border-emerald-200"
                    : "bg-slate-100 border-slate-200"
                }`}
              >
                {resultMsg.status === "APPROVED" ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-slate-600" />
                )}
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg font-bold text-slate-900">
                  {resultMsg.status === "APPROVED" ? "Signature Approved" : "Request Declined"}
                </h1>
                <p className="text-xs text-slate-600 leading-relaxed">{resultMsg.message}</p>
              </div>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#087FC4] hover:bg-[#0868AE] text-white text-sm font-semibold rounded-xl transition-colors"
              >
                Open WON Portal
              </Link>
            </div>
          ) : !info?.valid ? (
            <div className="space-y-5 text-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6 text-rose-600" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg font-bold text-slate-900">
                  {info?.alreadyResponded ? "Already Responded" : "Invalid or Expired Link"}
                </h1>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {info?.message || "This signature approval link is no longer valid."}
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to WON Portal
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#087FC4]">
                  <PenTool className="w-3.5 h-3.5" />
                  <span>Signature Authorization</span>
                </div>
                <h1 className="text-xl font-bold text-slate-900">
                  Hi {info.targetName}, review this request
                </h1>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-900">{info.requesterName}</strong> is requesting
                  permission to attach your digital signature to:
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#E2EEFC] space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#087FC4]">
                  {info.contextType === "FUND" ? "Fund Voucher / Receipt" : "Agency Document"}
                </span>
                <p className="text-sm font-bold text-slate-900">{info.contextTitle}</p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision("DECLINED")}
                  className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Decline
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision("APPROVED")}
                  className="py-3 px-4 rounded-xl bg-[#087FC4] hover:bg-[#0868AE] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  {submitting ? "Submitting..." : "Approve & Allow"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SignConsentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F8FD] flex items-center justify-center p-4">
          <RefreshCw className="w-6 h-6 animate-spin text-[#087FC4]" />
        </div>
      }
    >
      <SignConsentContent />
    </Suspense>
  );
}
