import React from "react";
import { ShieldCheck, Scale, AlertTriangle, FileText, Truck, RefreshCcw, Lock } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Conditions of <span className="text-gradient">Use</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Last updated: {new Date().toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-12">
          {/* Trust Banner */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary">Mehta&apos;s Trust Guarantee</h3>
              <p className="text-muted-foreground mt-1">
                Welcome to Mehta&apos;s Mobiles. We provide our services to you subject to the following conditions. If you visit or shop within this website, you accept these conditions. Please read them carefully.
              </p>
            </div>
          </div>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold">1. Privacy</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Please review our Privacy Notice, which also governs your visit to our website, to understand our practices. Your use of Mehta&apos;s Mobiles services is also subject to our Privacy Policy.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                <FileText className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold">2. Electronic Communications</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              When you use Mehta&apos;s Mobiles services, or send e-mails, text messages, and other communications from your desktop or mobile device to us, you may be communicating with us electronically. You consent to receive communications from us electronically, such as e-mails, texts, mobile push notices, or notices and messages on this site.
            </p>
          </section>

          <section className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4 text-yellow-500">
              <AlertTriangle className="w-6 h-6" />
              <h2 className="text-2xl font-bold">3. Special Notice: Open Box Inventory</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Mehta&apos;s Mobiles specializes in <strong>Open Box</strong> electronics. These are items that have been opened, handled, or returned, and may show minor signs of use or cosmetic imperfections.
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>As-Is Basis:</strong> All Open Box items are sold on an &quot;AS-IS&quot; basis unless explicitly stated otherwise. We do not guarantee original manufacturer packaging, manuals, or accessories unless specified in the product description.</li>
                <li><strong>Customer Responsibility:</strong> It is the <strong>sole responsibility of the customer</strong> to inspect the device upon delivery (Open Box Delivery). By accepting the delivery and providing the OTP, the customer acknowledges that the device is in acceptable condition and matches the description.</li>
                <li><strong>Minor Imperfections:</strong> Customers acknowledge that Open Box items may have minor scratches, scuffs, or battery health cycles that do not affect core functionality. These are not grounds for a return.</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                <Truck className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold">4. Risk of Loss</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              All items purchased from Mehta&apos;s Mobiles are made pursuant to a shipment contract. This means that the risk of loss and title for such items pass to you upon our delivery to the carrier. For local deliveries in Vadodara, the risk passes upon the completion of Open Box inspection and handover.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                <RefreshCcw className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold">5. Returns, Refunds and Title</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Mehta&apos;s Mobiles does not take title to returned items until the item arrives at our fulfillment center. At our discretion, a refund may be issued without requiring a return. In this situation, Mehta&apos;s Mobiles does not take title to the refunded item. For more information about our returns and refunds, please see our Returns Center. Returns are only accepted if the device is found to be non-functional upon delivery and reported within 24 hours. Change of mind returns are not accepted for Open Box items.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4 text-purple-500">
              <Scale className="w-6 h-6" />
              <h2 className="text-2xl font-bold">6. Limitation of Liability</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              THE MEHTA&apos;S MOBILES SERVICES AND ALL INFORMATION, CONTENT, MATERIALS, PRODUCTS (INCLUDING SOFTWARE) AND OTHER SERVICES INCLUDED ON OR OTHERWISE MADE AVAILABLE TO YOU THROUGH THE MEHTA&apos;S MOBILES SERVICES ARE PROVIDED BY MEHTA&apos;S MOBILES ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS, UNLESS OTHERWISE SPECIFIED IN WRITING. MEHTA&apos;S MOBILES MAKES NO REPRESENTATIONS OR WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, AS TO THE OPERATION OF THE MEHTA&apos;S MOBILES SERVICES, OR THE INFORMATION, CONTENT, MATERIALS, PRODUCTS (INCLUDING SOFTWARE) OR OTHER SERVICES INCLUDED ON OR OTHERWISE MADE AVAILABLE TO YOU THROUGH THE MEHTA&apos;S MOBILES SERVICES, UNLESS OTHERWISE SPECIFIED IN WRITING. YOU EXPRESSLY AGREE THAT YOUR USE OF THE MEHTA&apos;S MOBILES SERVICES IS AT YOUR SOLE RISK.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-2xl font-bold">7. Disputes</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Any dispute or claim relating in any way to your use of any Mehta&apos;s Mobiles Service, or to any products or services sold or distributed by Mehta&apos;s Mobiles or through the website will be resolved by binding arbitration, rather than in court. We each agree that any dispute resolution proceedings will be conducted only on an individual basis and not in a class, consolidated or representative action. These terms shall be subject to the exclusive jurisdiction of the courts in <strong>Vadodara, Gujarat</strong>.
            </p>
          </section>
        </div>

        <div className="mt-12 text-center text-sm text-muted-foreground italic">
          By purchasing from Mehta&apos;s Mobiles, you acknowledge that you have read, understood, and agreed to these Conditions of Use.
        </div>
      </div>
    </div>
  );
}
