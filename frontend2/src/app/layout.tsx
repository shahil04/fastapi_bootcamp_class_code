import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daymark | Todo",
  description: "A calmer way to keep track of today's priorities.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
