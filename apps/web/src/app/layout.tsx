import type { Metadata } from "next";
import "./globals.css";
import { TRPCProvider } from "@/providers/TRPCProvider";

export const metadata: Metadata = {
  title: "Quiz App",
  description: "Test your JavaScript knowledge",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  );
}
