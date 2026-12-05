"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Star,
  Store,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const navItems: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem =
    navItems.find((item) =>
      item.exact
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) || navItems[0];

  function handleLogout() {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    router.push("/login");
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-5 text-primary">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pb-6 border-b border-primary/10">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shadow-md shadow-accent/30">
              <ShieldCheck className="w-5 h-5 text-surface" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight block leading-none text-surface">
                Admin Studio
              </span>
              <span className="text-[11px] text-primary/60 tracking-wider uppercase mt-1 block">
                Store Control
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-primary/70 hover:text-surface hover:bg-primary/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5 mt-6">
          <span className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-primary/45">
            Management
          </span>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-accent text-surface font-semibold shadow-md shadow-accent/25"
                    : "text-primary/75 hover:bg-secondary-soft hover:text-surface"
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive
                      ? "text-surface"
                      : "text-primary/55 group-hover:text-accent"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="pt-4 border-t border-primary/10 flex flex-col gap-1.5">
        <Link
          href="/"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-primary/75 hover:bg-secondary-soft hover:text-surface transition-colors"
        >
          <Store className="w-4 h-4 text-primary/55" />
          <span>Back to Store</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-danger/90 hover:bg-danger/15 hover:text-danger transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full h-screen flex bg-secondary overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-secondary">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-secondary/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-secondary h-full z-10 shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Right Main Area */}
      <div className="flex-1 h-full flex flex-col lg:p-3 lg:pl-0 overflow-hidden">
        <div className="w-full h-full bg-primary lg:rounded-2xl shadow-2xl border border-border-subtle flex flex-col overflow-hidden">
          {/* Top Header Bar */}
          <header className="h-16 shrink-0 bg-surface border-b border-border-subtle px-4 lg:px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-border-subtle text-secondary hover:bg-primary transition-colors"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div>
                <h2 className="text-base font-semibold text-secondary leading-tight">
                  {activeItem.label}
                </h2>
                <p className="text-xs text-text-muted hidden sm:block">
                  Admin Panel / {activeItem.label}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-accent-soft text-accent">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                Admin Mode
              </span>

              <div className="w-9 h-9 rounded-full bg-secondary text-surface flex items-center justify-center text-xs font-bold">
                AD
              </div>
            </div>
          </header>

          {/* Dynamic Page Content */}
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </div>
  );
}