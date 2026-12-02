import "./globals.css";
import type { ReactNode } from "react";
export const metadata = {
  title: "Grove · Table studio",
  description: "Restaurant design system preview",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
