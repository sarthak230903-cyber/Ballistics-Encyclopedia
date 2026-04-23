"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/40 px-6 py-16">
      <div className="absolute inset-0 bg-hero-grid bg-[size:22px_22px] opacity-40" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 space-y-6 text-center">
        <h1 className="text-4xl font-black tracking-tight md:text-6xl">BallisticLens</h1>
        <p className="text-lg text-zinc-300 md:text-xl">Firearm Ballistics Encyclopedia</p>
        <Link href="/explore"><Button className="h-12 px-7">Explore Database</Button></Link>
        <div className="mx-auto max-w-3xl"><Card className="glass p-3 text-sm text-zinc-300">30+ Firearms | Detailed Ballistics | 100% Free</Card></div>
        <div className="grid gap-3 md:grid-cols-3">
          {["Search", "Compare", "Learn"].map((item) => (
            <Card key={item} className="glass p-4">{item}</Card>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
