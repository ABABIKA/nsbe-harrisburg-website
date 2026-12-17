"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
// Focus ring for links on the navy sidebar (Pugh Blue shows on navy).
const darkFocus = "focus:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--focus-dark)]";

export type NavItem = {
  href: string;
  label: string;
  group?: string; // small heading shown above this item
};

export function PortalNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Member portal">
      <ul className="space-y-1">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <li key={item.href}>
              {item.group ? (
                <p className="px-3 pb-1 pt-5 text-xs font-bold uppercase tracking-widest text-[color:var(--psu-pugh)]">
                  {item.group}
                </p>
              ) : null}
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-sm font-bold ${darkFocus} ${
                  active
                    ? "bg-white text-[color:var(--psu-navy)]! shadow-[inset_4px_0_0_var(--torch-gold)]"
                    : "text-white hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Phone-width menu. Keyed by the current page so it closes after you navigate.
export function PortalMobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <details key={pathname} className="group relative">
      <summary
        className={`flex cursor-pointer list-none items-center rounded-[8px] border border-white/60 px-4 py-2 text-sm font-bold text-white ${darkFocus}`}
      >
        Menu
      </summary>
      <div className="absolute right-0 z-30 mt-2 w-64 rounded-[8px] bg-[color:var(--psu-navy)] p-3 text-white shadow-xl ring-1 ring-white/20">
        <PortalNav items={items} />
      </div>
    </details>
  );
}
