"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, XCircle, RefreshCw, Mail, Building2, BadgeCheck, CalendarDays, ExternalLink, Globe } from "lucide-react";

function SocialBrandIcon({ label, url }: { label: string; url: string }) {
  const key = `${label} ${url}`.toLowerCase();
  if (key.includes("instagram")) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#E4405F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }
  if (key.includes("linkedin")) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="#0A66C2">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }
  if (key.includes("github")) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="#181717">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    );
  }
  if (key.includes("twitter") || key.includes("x.com") || key.trim() === "x") {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="#0F172A">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (key.includes("youtube") || key.includes("youtu.be")) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="#FF0000">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    );
  }
  if (key.includes("whatsapp") || key.includes("wa.me")) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="#25D366">
        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5-4.375-5.156-4.578-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375h.578c.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.109.203-.156.328-.313.5-.156.172-.328.391-.469.516-.156.141-.313.297-.141.609.188.313.813 1.344 1.75 2.172 1.203 1.078 2.219 1.406 2.531 1.563.313.156.5.125.688-.078.188-.203.781-.906.984-1.219.203-.313.406-.266.688-.156.281.109 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
      </svg>
    );
  }
  return <Globe className="w-3.5 h-3.5 shrink-0 text-[#087FC4]" />;
}
import { API_BASE_URL } from "../../../services/api";

interface VerifiedMemberData {
  verified: boolean;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  department?: string;
  eidNumber?: string;
  sparkBalance?: number;
  bio?: string;
  joinedDate?: string;
  daysInAgency?: number;
  socialLinks?: { label: string; url: string }[];
}

export default function VerifyMemberPage() {
  const params = useParams();
  const eid = typeof params?.eid === "string" ? decodeURIComponent(params.eid) : "";
  const [data, setData] = useState<VerifiedMemberData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eid) {
      setLoading(false);
      return;
    }
    fetch(`${API_BASE_URL}/auth/verify/${encodeURIComponent(eid)}`)
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch(() => setData({ verified: false, eidNumber: eid }))
      .finally(() => setLoading(false));
  }, [eid]);

  const roleLabel =
    data?.role === "SUPER_ADMIN"
      ? "Super Admin"
      : data?.role === "ADMIN"
      ? "Admin"
      : data?.role === "LEAD"
      ? "Team Lead"
      : "Member";

  return (
    <div className="min-h-screen bg-[#F4F8FD] bg-gradient-to-br from-[#F5FAFF] via-[#EAF4FF]/50 to-[#F8FBFF] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E2EEFC] shadow-xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <img src="/won-logo.png" alt="WON" className="h-7 w-auto object-contain" />
          <span className="text-[11px] font-semibold text-slate-500">Member Verification</span>
        </div>

        {loading ? (
          <div className="p-12 text-center space-y-2">
            <RefreshCw className="w-6 h-6 animate-spin text-[#087FC4] mx-auto" />
            <p className="text-xs text-slate-500">Verifying member credential...</p>
          </div>
        ) : data?.verified ? (
          <div className="p-6 space-y-5">
            {/* Verified Banner */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-emerald-900">Verified WON Agency Member</p>
                <p className="text-[11px] text-emerald-700">This ID credential is active and authentic.</p>
              </div>
            </div>

            {/* Frosted Identity Card Preview */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-[#F7FAFD] to-[#E9F3FE] p-5 border border-[#D5E6F8]">
              <div className="absolute right-0 bottom-0 left-0 h-28 opacity-25 pointer-events-none select-none z-0">
                <img
                  src="/mountain-panorama.png"
                  alt=""
                  className="w-full h-full object-cover object-bottom mix-blend-multiply opacity-50"
                />
              </div>

              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-widest uppercase font-semibold text-[#087FC4]">
                    Agency ID Card
                  </span>
                </div>

                <div className="flex items-center space-x-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E0EEFC] to-[#BAE0FD] border-2 border-white shadow-xs text-[#0868AE] font-serif-fraunces font-bold text-xl flex items-center justify-center shrink-0">
                    {(data.name || "M")
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif-fraunces text-xl font-normal text-[#101C34] leading-tight truncate">
                      {data.name}
                    </h2>
                    <p className="text-xs font-medium text-[#087FC4] mt-0.5 truncate">
                      {data.department || "General Operations"}
                    </p>
                  </div>
                </div>

                <div className="pt-2 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-[#647895] block">
                      Member ID
                    </span>
                    <span className="font-semibold text-[#101C34]">
                      {(data.eidNumber || "").replace(/^#/, "")}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-[#647895] block">
                      Status
                    </span>
                    <span className="inline-flex items-center space-x-1 font-bold text-emerald-700">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      <span>Active</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Extra Details */}
            <div className="space-y-2.5 text-xs bg-[#F8FBFE] rounded-2xl border border-[#E5F2FF] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#647895] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#087FC4]" /> Email
                </span>
                <span className="font-medium text-[#101C34] truncate">{data.email}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#647895] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#087FC4]" /> Department
                </span>
                <span className="font-medium text-[#101C34]">{data.department}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#647895] flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5 text-[#087FC4]" /> Status
                </span>
                <span className="font-semibold text-emerald-700">Active</span>
              </div>
              {typeof data.daysInAgency === "number" && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#647895] flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-[#087FC4]" /> Time in Agency
                  </span>
                  <span className="font-semibold text-[#101C34]">
                    {data.daysInAgency} {data.daysInAgency === 1 ? "Day" : "Days"}
                  </span>
                </div>
              )}
              {data.bio && (
                <div className="pt-2 border-t border-[#E5F2FF]">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-[#647895] mb-1">Bio</p>
                  <p className="text-[#101C34] leading-relaxed">{data.bio}</p>
                </div>
              )}
            </div>

            {/* Social Media Handles & Custom Link Buttons */}
            {data.socialLinks && data.socialLinks.length > 0 && (() => {
              const count = data.socialLinks.length;
              const gridClass =
                count === 1
                  ? "grid-cols-1"
                  : count === 2 || count === 4
                  ? "grid-cols-2"
                  : count === 3
                  ? "grid-cols-3"
                  : "grid-cols-2 sm:grid-cols-3";
              return (
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-[#647895] px-1">
                  Socials &amp; Links
                </p>
                <div className={`grid ${gridClass} gap-2`}>
                  {data.socialLinks.map((link, idx) => {
                    const isWp = link.label.toLowerCase().includes("whatsapp");
                    const href =
                      link.url.startsWith("http://") || link.url.startsWith("https://")
                        ? link.url
                        : isWp
                        ? (() => {
                            let d = link.url.replace(/\D/g, "");
                            if (d.length === 10) d = `91${d}`;
                            return `https://wa.me/${d}`;
                          })()
                        : `https://${link.url}`;
                    return (
                      <a
                        key={`${link.label}-${idx}`}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F1F7FD] border border-[#D5E6F8] text-[#101C34] text-xs font-semibold transition-all shadow-2xs min-w-0"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <SocialBrandIcon label={link.label} url={link.url} />
                          <span className="truncate">{link.label}</span>
                        </span>
                        <ExternalLink className="w-3 h-3 shrink-0 text-[#647895]" />
                      </a>
                    );
                  })}
                </div>
              </div>
              );
            })()}
          </div>
        ) : (
          <div className="p-8 text-center space-y-3">
            <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h2 className="text-base font-bold text-[#101C34]">Member Not Found</h2>
            <p className="text-xs text-slate-500">
              No active WON agency member matched credential <span className="font-semibold">{eid}</span>.
            </p>
          </div>
        )}

        <div className="px-6 py-4 bg-[#F8FBFE] border-t border-[#E5F2FF] text-center text-[11px] text-slate-400">
          © 2026 WON • Official Member Verification
        </div>
      </div>
    </div>
  );
}
