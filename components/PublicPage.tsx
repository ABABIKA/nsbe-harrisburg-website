import { Navbar } from "./Navbar";
import Link from "next/link";
import { PublicFooter } from "./PublicFooter";

export function PublicPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell public-shell">
      <Navbar />
      <main><Link className="public-back" href="/#top">← Back to homepage</Link>{children}</main>
      <PublicFooter />
    </div>
  );
}
