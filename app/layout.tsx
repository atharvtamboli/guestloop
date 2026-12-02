import "./globals.css";
import type { ReactNode } from "react";
export const metadata = {
  title: "GuestLoop · Grove restaurant demo",
  description: "Experience QR menus, rewards and guest loyalty with GuestLoop.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
