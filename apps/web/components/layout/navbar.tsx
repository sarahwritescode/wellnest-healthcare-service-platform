"use client"; // runs in the browser: it needs to know the current page and open the mobile menu

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/layout/logo";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { NAV_LINKS } from "@/lib/nav-links";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false); // is the mobile menu open?

  const linkClass = (href: string) =>
    cn(
      "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
      pathname === href ? "text-primary" : "text-foreground",
    );

  return (
    <header className="nav-banner sticky top-0 z-40 border-b">
      <div className="relative mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <Logo />

        {/* Wide screens */}
        <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {/* Nothing is shown until we know, so the buttons do not flash for logged-in users. */}
          {!loading && user && <UserMenu user={user} />}
          {!loading && !user && (
            <div className="hidden items-center gap-2 xl:flex">
              <Button asChild variant="ghost">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}

          {/* Phones and tablets */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="xl:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="font-serif text-xl text-forest">Menu</SheetTitle>
                <SheetDescription className="sr-only">Website navigation</SheetDescription>
              </SheetHeader>
              <nav aria-label="Mobile" className="flex flex-col gap-1 px-4">
                {NAV_LINKS.map((link) => (
                  <Link key={link.href} href={link.href} className={linkClass(link.href)} onClick={() => setOpen(false)}>
                    {link.label}
                  </Link>
                ))}
                {!user && (
                  <>
                    <Button asChild variant="outline" className="mt-4">
                      <Link href="/login" onClick={() => setOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link href="/register" onClick={() => setOpen(false)}>
                        Register
                      </Link>
                    </Button>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
