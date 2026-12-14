import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { UserProvider } from "@/context/usercontext";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "ForgeStack parts: components for create-forgestack apps", template: "%s · ForgeStack parts" },
  description:
    "Copy-and-paste components for ForgeStack apps: Firebase sign-in, uploads, live lists, waitlists, dashboards and more. Install with the shadcn CLI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        {/* The same provider a create-forgestack app has, so the parts run exactly as they will for you. */}
        <UserProvider>{children}</UserProvider>
      </body>
    </html>
  );
}
