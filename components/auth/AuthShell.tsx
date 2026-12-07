import Image from "next/image";
import Link from "next/link";
import { Barlow_Condensed, Inter } from "next/font/google";
import type { ReactNode } from "react";
import ArrowIcon from "./ArrowIcon";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["800"] });
const body = Inter({ subsets: ["latin"], weight: ["400", "600", "700"] });

// Page frame shared by sign-in and sign-up: a Penn State navy panel with
// the chapter name and a big stacked headline, next to a light panel
// holding the form. The flame stripe across the top carries the NSBE colors.
export default function AuthShell({
  eyebrow,
  lines,
  intro,
  children,
}: {
  eyebrow: string;
  lines: [string, string];
  intro: string;
  children: ReactNode;
}) {
  return (
    <main
      className={`${body.className} min-h-screen bg-[color:var(--paper)] text-[color:var(--ink)] lg:grid lg:grid-cols-[1.1fr_1fr]`}
    >
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-10 flex h-1.5 lg:h-2">
        <span className="flex-1 bg-[color:var(--nsbe-red)]" />
        <span className="flex-1 bg-[color:var(--torch-gold)]" />
        <span className="flex-1 bg-[color:var(--nsbe-green)]" />
      </div>
      <section className="relative overflow-hidden bg-[color:var(--psu-navy)] px-6 py-10 text-white sm:px-12 lg:flex lg:flex-col lg:justify-center lg:px-16 lg:py-20">
        <div className="relative">
          <div className="flex items-center gap-4">
            <Image
              src="/images/nsbe-pennstatehbg-logo-256.png"
              alt="NSBE at Penn State Harrisburg chapter logo"
              width={72}
              height={72}
              preload
              className="h-16 w-16 rounded-full object-contain sm:h-[72px] sm:w-[72px]"
            />
            <p className="text-sm font-bold tracking-wide text-white/90">
              NSBE at Penn State Harrisburg
            </p>
          </div>
          <h1
            className={`${display.className} mt-6 text-[clamp(3.5rem,11vw,7.5rem)] uppercase leading-[0.88]`}
          >
            {lines[0]}
            <br />
            <span className="text-[color:var(--psu-pugh)]">{lines[1]}</span>
          </h1>
          <span aria-hidden="true" className="mt-6 block h-1 w-[72px] bg-[color:var(--torch-gold)]" />
          <p className={`${display.className} mt-3 text-2xl tracking-wide text-[color:var(--torch-gold)]`}>
            Penn State Harrisburg Chapter
          </p>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-white/85">
            {intro}
          </p>
        </div>
      </section>

      <section className="flex items-center px-6 py-10 sm:px-12 lg:px-16 lg:py-20">
        <div className="mx-auto w-full max-w-md">
          <p className="text-xs font-bold uppercase tracking-widest">{eyebrow}</p>
          <div className="mt-4 rounded-[4px] border border-[color:var(--line)] bg-white p-6 sm:p-8">
            {children}
          </div>
          <p className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-[8px] border border-[color:var(--psu-navy)] bg-white px-4 py-2.5 text-sm font-bold text-[color:var(--psu-navy)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--focus-light)]"
            >
              Back to the public website
              <ArrowIcon />
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
