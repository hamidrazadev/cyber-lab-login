import type { ReactNode } from "react";
import "./globals.css";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export const metadata = {
  title: {
    default: "LoginLab — Vulnerable vs Secure Login",
    template: "%s · LoginLab",
  },
  description:
    "An educational security lab comparing a vulnerable and a secure login flow. Run locally with dummy data only.",
};

// Static, developer-authored theme bootstrap: applies the saved choice before first paint.
// It contains no server or user data. Storage access is guarded because it can throw.
const themeScript = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t="system";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="system"}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="system" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SiteHeader />
        <div id="main-content" className="site-main">
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
