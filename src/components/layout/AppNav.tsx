import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/leads", label: "Leads" },
  { href: "/outreach", label: "Outreach" },
  { href: "/personalization", label: "Personalization" },
  { href: "/inbox", label: "Inbox" },
];

export function AppNav() {
  return (
    <header className="border-b bg-[var(--card)]">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-semibold">LinkedIn GTM Agent</Link>
        <nav className="flex items-center gap-4 text-sm">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-[var(--muted)] hover:text-[var(--foreground)]">
              {link.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
