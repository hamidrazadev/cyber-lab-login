import Link from "next/link";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/vulnerable", label: "Vulnerable" },
  { href: "/secure", label: "Secure" },
  { href: "/documentation", label: "Documentation" },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>
          <p className="site-footer__name">LoginLab — Vulnerable vs Secure Login</p>
          <p className="site-footer__note">Educational lab. Run on localhost with dummy data only.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="site-footer__links">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
