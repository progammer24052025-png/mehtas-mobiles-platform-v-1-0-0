"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Smartphone
} from "lucide-react";

const footerLinks = {
  shop: [
    { name: "Smartphones", href: "/products?category=smartphones" },
    { name: "Tablets", href: "/products?category=tablets" },
    { name: "Laptops", href: "/products?category=laptops" },
    { name: "Smartwatches", href: "/products?category=smartwatches" },
    { name: "Earbuds & Audio", href: "/products?category=audio" },
    { name: "Open Box Deals", href: "/products?condition=open-box" },
  ],
  brands: [
    { name: "Apple", href: "/products?brand=apple" },
    { name: "Samsung", href: "/products?brand=samsung" },
    { name: "OnePlus", href: "/products?brand=oneplus" },
    { name: "Google", href: "/products?brand=google" },
    { name: "Xiaomi", href: "/products?brand=xiaomi" },
    { name: "Nothing", href: "/products?brand=nothing" },
  ],
  support: [
    { name: "Contact Us", href: "/contact" },
    { name: "Track Order", href: "/orders" },
    { name: "Returns & Refunds", href: "/returns" },
    { name: "Warranty Info", href: "/warranty" },
    { name: "FAQs", href: "/faq" },
    { name: "Delivery Info", href: "/delivery" },
  ],
  company: [
    { name: "About Us", href: "/about" },
    { name: "Why Open Box?", href: "/open-box-info" },
    { name: "Blog", href: "/blog" },
    { name: "Careers", href: "/careers" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
  ],
};

const socialLinks = [
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Youtube, href: "#", label: "YouTube" },
];

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-12">
              <div className="col-span-2 md:col-span-3 lg:col-span-2">
<Link href="/" className="flex items-center gap-3 mb-6">
                    <Image
                      src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/project-uploads/a56ec1d9-5954-4c13-9632-929cadc5084f/mehta-mobile-1767889727143.jpeg?width=8000&height=8000&resize=contain"
                      alt="Mehta's Mobiles"
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                  <span className="font-bold text-xl tracking-tight">
                    Mehta&apos;s <span className="text-gradient">Mobiles</span>
                  </span>
                </Link>
            <p className="text-muted-foreground text-sm mb-6 max-w-sm">
              Your trusted destination for new and open-box mobile devices.
              Quality guaranteed, prices unmatched.
            </p>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-purple-400" />
                <span>Vadodara, Gujarat, India</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-purple-400" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-purple-400" />
                <span>support@mehtasmobiles.com</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-4">Shop</h3>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-4">Brands</h3>
            <ul className="space-y-3">
              {footerLinks.brands.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-4">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-purple-500/20 transition-colors"
                aria-label={social.label}
              >
                <social.icon className="w-4 h-4" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <span>&copy; {new Date().getFullYear()} Mehta&apos;s Mobiles. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-4">
            <Image
              src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=80&h=30&fit=crop"
              alt="Secure payments"
              width={80}
              height={30}
              className="h-6 w-auto opacity-60"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
