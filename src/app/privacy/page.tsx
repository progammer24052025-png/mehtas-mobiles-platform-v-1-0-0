import React from "react";
import { Lock, Eye, Shield, Database } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Privacy <span className="text-gradient">Policy</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Last updated: {new Date().toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-12">
          {/* Section 1: Information Collection */}
          <section>
            <div className="flex items-center gap-3 mb-4 text-blue-500">
              <Database className="w-6 h-6" />
              <h2 className="text-2xl font-bold">1. Information We Collect</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              We collect information that you provide directly to us when you create an account, make a purchase, or communicate with us. This includes:
            </p>
            <ul className="list-disc pl-6 mt-4 space-y-2 text-muted-foreground">
              <li>Contact information (name, email, phone number, shipping address).</li>
              <li>Payment details (processed securely via encrypted third-party payment gateways).</li>
              <li>Device information and browser data for a better shopping experience.</li>
              <li>Order history and communication logs.</li>
            </ul>
          </section>

          {/* Section 2: Use of Information */}
          <section>
            <div className="flex items-center gap-3 mb-4 text-green-500">
              <Eye className="w-6 h-6" />
              <h2 className="text-2xl font-bold">2. How We Use Your Information</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Your information is used to:
            </p>
            <ul className="list-disc pl-6 mt-4 space-y-2 text-muted-foreground">
              <li>Process and fulfill your orders for Open Box devices.</li>
              <li>Send transaction emails (Order confirmations, OTPs, Tracking links).</li>
              <li>Improve our website and customer service.</li>
              <li>Comply with legal obligations and prevent fraudulent transactions.</li>
            </ul>
          </section>

          {/* Section 3: Data Security */}
          <section>
            <div className="flex items-center gap-3 mb-4 text-purple-500">
              <Shield className="w-6 h-6" />
              <h2 className="text-2xl font-bold">3. Data Security</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              We implement industry-standard security measures to protect your personal data. However, no method of transmission over the internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your information, we cannot guarantee its absolute security.
            </p>
          </section>

          {/* Section 4: Third-Party Sharing */}
          <section>
            <div className="flex items-center gap-3 mb-4 text-orange-500">
              <Lock className="w-6 h-6" />
              <h2 className="text-2xl font-bold">4. Third-Party Services</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              We do not sell your personal information. We only share data with trusted third parties necessary to operate our business, such as:
            </p>
            <ul className="list-disc pl-6 mt-4 space-y-2 text-muted-foreground">
              <li>Payment processors (Stripe/Razorpay).</li>
              <li>Delivery and logistics partners.</li>
              <li>Email service providers for order notifications.</li>
            </ul>
          </section>

          {/* Section 5: Cookies */}
          <section>
            <h2 className="text-2xl font-bold mb-4">5. Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use cookies to enhance your browsing experience, remember your cart items, and analyze traffic. You can choose to disable cookies through your browser settings, but this may affect certain features of the website.
            </p>
          </section>

          {/* Section 6: Contact Us */}
          <section className="bg-secondary/50 rounded-xl p-6 border border-border">
            <h2 className="text-xl font-bold mb-2">Questions?</h2>
            <p className="text-muted-foreground">
              If you have any questions about this Privacy Policy, please contact us at:
              <br />
              <span className="font-semibold text-foreground">privacy@mehtasmobiles.com</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
