"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Toaster } from "sonner";
import { BarChart2, Users } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
  isActive: (pathname: string) => boolean;
};

function IconDashboard(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M4 13h6V4H4v9z" />
      <path d="M14 20h6V11h-6v9z" />
      <path d="M14 4h6v5h-6V4z" />
      <path d="M4 20h6v-6H4v6z" />
    </svg>
  );
}

function IconApplicants(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <path d="M20 8v6" />
      <path d="M23 11h-6" />
    </svg>
  );
}

function IconSimulate(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M4 19V5" />
      <path d="M4 5h16" />
      <path d="M10 10h10" />
      <path d="M10 15h10" />
      <path d="M7 10l3 3-3 3" />
    </svg>
  );
}

function IconSettings(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
      <path d="M19.4 15a1.8 1.8 0 0 0 .4 2l.1.1a2.2 2.2 0 0 1-1.6 3.7 2.2 2.2 0 0 1-1.6-.6l-.1-.1a1.8 1.8 0 0 0-2-.4 1.8 1.8 0 0 0-1.1 1.6V22a2.2 2.2 0 0 1-4.4 0v-.1a1.8 1.8 0 0 0-1.1-1.6 1.8 1.8 0 0 0-2 .4l-.1.1a2.2 2.2 0 0 1-3.2-3.2l.1-.1a1.8 1.8 0 0 0 .4-2 1.8 1.8 0 0 0-1.6-1.1H2a2.2 2.2 0 0 1 0-4.4h.1a1.8 1.8 0 0 0 1.6-1.1 1.8 1.8 0 0 0-.4-2l-.1-.1A2.2 2.2 0 0 1 6.6 1.8l.1.1a1.8 1.8 0 0 0 2 .4 1.8 1.8 0 0 0 1.1-1.6V2a2.2 2.2 0 0 1 4.4 0v.1a1.8 1.8 0 0 0 1.1 1.6 1.8 1.8 0 0 0 2-.4l.1-.1A2.2 2.2 0 0 1 22.2 6.6l-.1.1a1.8 1.8 0 0 0-.4 2 1.8 1.8 0 0 0 1.6 1.1H22a2.2 2.2 0 0 1 0 4.4h-.1a1.8 1.8 0 0 0-1.6 1.1z" />
    </svg>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems: NavItem[] = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: <IconDashboard className="h-5 w-5" />,
      isActive: (p) => p === "/dashboard" || p.startsWith("/dashboard/"),
    },
    {
      href: "/applicants",
      label: "Applicants",
      icon: <IconApplicants className="h-5 w-5" />,
      isActive: (p) => p === "/applicants" || p.startsWith("/applicants/"),
    },
    {
      href: "/analytics",
      label: "Analytics",
      icon: <BarChart2 size={20} />,
      isActive: (p) => p === "/analytics" || p.startsWith("/analytics/"),
    },
    {
      href: "/crm",
      label: "CRM",
      icon: <Users size={20} />,
      isActive: (p) => p === "/crm" || p.startsWith("/crm/"),
    },
    {
      href: "/simulate",
      label: "Simulate",
      icon: <IconSimulate className="h-5 w-5" />,
      isActive: (p) => p === "/simulate" || p.startsWith("/simulate/"),
    },
    {
      href: "/settings",
      label: "Settings",
      icon: <IconSettings className="h-5 w-5" />,
      isActive: (p) => p === "/settings" || p.startsWith("/settings/"),
    },
  ];

  return (
    <div className="min-h-screen">
      <aside
        className="fixed left-0 top-0 h-full z-20 w-[64px] group/sidebar hover:w-[220px] transition-[width] duration-200
                   bg-white/80 backdrop-blur border-r border-[var(--brand-slate)]"
      >
        <div className="h-16 flex items-center justify-center">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center font-display font-bold text-[var(--brand-navy)]"
            style={{ background: "var(--brand-coral)" }}
            aria-label="Fundwell"
          >
            FW
          </div>
        </div>

        <nav className="mt-4 flex flex-col gap-1 px-2">
          {navItems.map((item) => {
            const active = item.isActive(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex items-center gap-3 rounded-xl px-2 py-2 transition-colors"
                style={{
                  borderLeftWidth: active ? 3 : 0,
                  borderLeftStyle: "solid",
                  borderLeftColor: active ? "var(--brand-coral)" : "transparent",
                  background: active ? "rgba(255, 107, 74, 0.08)" : "transparent",
                }}
              >
                <span
                  className="flex items-center justify-center"
                  style={{ color: active ? "var(--brand-coral)" : "var(--brand-muted)" }}
                >
                  {item.icon}
                </span>
                <span
                  className="whitespace-nowrap font-body text-sm font-medium opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-200"
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="ml-[64px] w-full min-h-screen">
        <div className="px-6 py-6 max-w-[1400px]">
          {children}
        </div>
      </main>

      <Toaster position="top-right" richColors />
    </div>
  );
}

