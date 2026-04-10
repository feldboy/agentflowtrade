"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MaterialIcon } from "./material-icon";
import { cn } from "@/lib/utils";

interface NavLinkProps {
  href: string;
  icon: string;
  label: string;
}

export function NavLink({ href, icon, label }: NavLinkProps) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-4 py-3 font-headline uppercase tracking-wider text-[11px] transition-colors duration-200",
        active
          ? "text-primary border-r-2 border-primary bg-surface-container"
          : "text-on-surface-variant/60 hover:text-on-surface hover:bg-surface-container/50"
      )}
    >
      <MaterialIcon icon={icon} filled={active} size={20} />
      <span>{label}</span>
    </Link>
  );
}
