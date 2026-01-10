import type { Metadata } from "next";
import "./globals.css";
import ErrorReporter from "@/components/ErrorReporter";
import Script from "next/script";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { VisualEditsMessenger } from "orchids-visual-edits";
import { ConditionalLayout } from "@/components/ConditionalLayout";
import MehtaAssistant from "@/components/MehtaAssistant";

export const metadata: Metadata = {
  title: "Mehta's Mobiles | New & Open Box Electronics",
  description: "Your trusted destination for new and open-box mobile devices. Smartphones, tablets, laptops & more at unbeatable prices. Fast delivery across India.",
  keywords: ["mobile phones", "smartphones", "open box", "electronics", "tablets", "laptops", "Vadodara"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
    <body className="antialiased" suppressHydrationWarning>
        <Script
          id="orchids-browser-logs"
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/scripts/orchids-browser-logs.js"
          strategy="afterInteractive"
          data-orchids-project-id="a56ec1d9-5954-4c13-9632-929cadc5084f"
        />
        <AuthProvider>
          <ErrorReporter />
          <ConditionalLayout>
            {children}
          </ConditionalLayout>
            <VisualEditsMessenger />
            <MehtaAssistant />
            <Toaster position="top-right" richColors />

        </AuthProvider>
    </body>
    </html>
  );
}
