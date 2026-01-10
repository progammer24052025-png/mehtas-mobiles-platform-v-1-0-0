"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Shield,
  Award,
  Users,
  MapPin,
  CheckCircle2,
  Heart,
  Package,
  Truck,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const stats = [
  { value: "10+", label: "Years in Business" },
  { value: "50,000+", label: "Happy Customers" },
  { value: "15,000+", label: "Products Sold" },
  { value: "4.8/5", label: "Customer Rating" },
];

const values = [
  {
    icon: Shield,
    title: "Trust & Transparency",
    description: "Every Open Box item is thoroughly inspected with condition honestly disclosed. No surprises, just quality.",
  },
  {
    icon: Award,
    title: "Quality Assurance",
    description: "We only sell 100% original products. Every device passes our rigorous 50-point quality check.",
  },
  {
    icon: Users,
    title: "Customer First",
    description: "Your satisfaction is our priority. From purchase to after-sales, we're with you every step.",
  },
  {
    icon: Heart,
    title: "Passion for Tech",
    description: "We're tech enthusiasts ourselves. We help you find the perfect device for your needs.",
  },
];

const timeline = [
  {
    year: "2014",
    title: "The Beginning",
    description: "Started as a small mobile repair shop in Vadodara with a vision to provide quality tech at fair prices.",
  },
  {
    year: "2017",
    title: "Expanding Horizons",
    description: "Introduced Open Box products, revolutionizing how customers could save on premium devices.",
  },
  {
    year: "2020",
    title: "Going Digital",
    description: "Launched our online store to serve customers across India with the same trust and quality.",
  },
  {
    year: "2024",
    title: "Growing Strong",
    description: "Now serving over 50,000 happy customers with an expanded range of products and services.",
  },
];

const team = [
  {
    name: "Rohan Mehta",
    role: "Founder & CEO",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop",
    description: "Tech enthusiast with 15+ years in the mobile industry.",
  },
  {
    name: "Priya Sharma",
    role: "Head of Operations",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop",
    description: "Ensures every order reaches you perfectly.",
  },
  {
    name: "Amit Patel",
    role: "Technical Lead",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop",
    description: "Expert in quality inspection and device verification.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-mesh">
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-500/10 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-12">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground">About Us</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Badge className="mb-4 bg-purple-500/20 text-purple-400 border-purple-500/30">
                Our Story
              </Badge>
              <h1 className="text-4xl sm:text-5xl font-bold mb-6 leading-tight">
                Bringing Premium Tech to Everyone
              </h1>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Mehta&apos;s Mobiles started with a simple belief: everyone deserves access to 
                quality technology without breaking the bank. What began as a small repair 
                shop in Vadodara has grown into a trusted destination for new and open-box 
                electronics.
              </p>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                We pioneered the concept of quality-assured Open Box products in Gujarat, 
                allowing our customers to save significantly on premium devices while 
                enjoying the same warranty and peace of mind as new purchases.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild>
                  <Link href="/products">Shop Now</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/contact">Contact Us</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="relative"
            >
              <div className="relative aspect-square rounded-3xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&h=800&fit=crop"
                  alt="Mehta's Mobiles Store"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-card rounded-2xl border border-border p-6 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Based in Vadodara</p>
                    <p className="text-sm text-muted-foreground">Serving all of India</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 border-y border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <p className="text-4xl font-bold text-gradient mb-2">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">What Sets Us Apart</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our commitment to quality, transparency, and customer satisfaction 
              makes us the preferred choice for tech enthusiasts across India.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-card rounded-2xl border border-border p-6 hover:border-purple-500/50 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4">
                  <value.icon className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-b from-purple-500/5 to-transparent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">Our Journey</h2>
            <p className="text-muted-foreground">
              From a small repair shop to a trusted tech destination
            </p>
          </motion.div>

          <div className="relative">
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-border -translate-x-1/2 hidden md:block" />
            
            {timeline.map((item, index) => (
              <motion.div
                key={item.year}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`relative md:w-1/2 mb-8 last:mb-0 ${
                  index % 2 === 0 ? "md:pr-12 md:ml-0" : "md:pl-12 md:ml-auto"
                }`}
              >
                <div className="hidden md:block absolute top-3 w-4 h-4 rounded-full bg-purple-500 border-4 border-background"
                  style={{ 
                    [index % 2 === 0 ? 'right' : 'left']: '-2rem',
                  }}
                />
                <div className="bg-card rounded-2xl border border-border p-6">
                  <Badge className="mb-3 bg-purple-500/20 text-purple-400 border-purple-500/30">
                    {item.year}
                  </Badge>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">Meet Our Team</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              The passionate people behind Mehta&apos;s Mobiles
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-card rounded-2xl border border-border overflow-hidden text-center"
              >
                <div className="relative h-64">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-semibold text-lg">{member.name}</h3>
                  <p className="text-sm text-purple-400 mb-2">{member.role}</p>
                  <p className="text-sm text-muted-foreground">{member.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 to-purple-900 p-8 md:p-12 lg:p-16"
          >
            <div className="relative z-10 max-w-2xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Experience the Difference?
              </h2>
              <p className="text-white/80 text-lg mb-8">
                Join thousands of satisfied customers who trust Mehta&apos;s Mobiles 
                for their tech needs.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" className="bg-white text-purple-900 hover:bg-white/90" asChild>
                  <Link href="/products">Browse Products</Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" asChild>
                  <Link href="/contact">Get in Touch</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
