import Link from "next/link";
import Logo from "@/components/Logo";
import Nav from "@/components/Nav";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      {children}
      <footer className="foot">
        <div className="wrap">
          <div><Logo /><p>Nyota (न्योता) is Hindi for an invitation.</p></div>
          <nav aria-label="Footer">
            <Link href="/create">Make a card</Link><Link href="/templates">Templates</Link><Link href="/my">My cards</Link><Link href="/pricing">Pricing</Link><Link href="/contact">Contact</Link><Link href="/terms">Terms</Link><Link href="/refunds">Refunds</Link><Link href="/privacy">Privacy</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
