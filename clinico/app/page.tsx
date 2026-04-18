"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarCheck2, Clock3, ShieldCheck, SmilePlus, Sparkles, Star, Stethoscope, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/common/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";

const services = [
  {
    title: "Preventive Care",
    text: "Professional cleaning, periodic checkups, and complete oral-health guidance.",
    image: "https://images.unsplash.com/photo-1629909615957-be75d7ed9b22?auto=format&fit=crop&w=900&q=80",
    icon: ShieldCheck
  },
  {
    title: "Restorative Dentistry",
    text: "Fillings, crowns, and root-canal treatments with a comfort-first approach.",
    image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80",
    icon: SmilePlus
  },
  {
    title: "Cosmetic Smile Design",
    text: "Whitening, veneers, and smile design plans for natural premium aesthetics.",
    image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80",
    icon: Sparkles
  }
];

const testimonials = [
  "Clinico transformed our clinic workflow and reduced no-shows by 35%.",
  "The patient portal is clear, beautiful, and easy to use on mobile.",
  "Best dashboard experience for appointments, billing, and records."
];

const stats = [
  { label: "Patient Satisfaction", value: "98%", icon: Star },
  { label: "Average Wait Time", value: "8 min", icon: Clock3 },
  { label: "Appointments / Month", value: "1.2k+", icon: CalendarCheck2 },
  { label: "Active Specialists", value: "24", icon: Users }
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-cyan-50/70 via-background to-background">
      <header className="container flex items-center justify-between py-6">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="outline">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Get Started</Link>
          </Button>
        </div>
      </header>

      <section className="container grid items-center gap-8 py-10 lg:grid-cols-2 lg:py-14">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-1 text-sm text-muted-foreground">
            <Stethoscope className="h-4 w-4 text-primary" />
            Feel like a real premium clinic
          </span>
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">Modern Dental Experience That Feels Real</h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Clinico gives patients and doctors a true clinic-like journey: beautiful reception feel, smart bookings, medical records, and seamless billing in one place.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="shadow-lg shadow-primary/20">
              <Link href="/register">Book Appointment</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/login">Enter Portal</Link>
            </Button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }} className="relative">
          <div className="relative overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-primary/10">
            <Image
              src="https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=1400&q=80"
              alt="Modern dental clinic room"
              width={1400}
              height={900}
              className="h-[420px] w-full object-cover"
              priority
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent p-6 text-white">
              <p className="mb-1 text-sm text-white/90">Clinic Interior</p>
              <h3 className="text-2xl font-semibold">Comfortable, clean, and trust-building atmosphere</h3>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden rounded-xl border bg-background/95 p-4 shadow-lg md:block">
            <p className="text-xs text-muted-foreground">Average patient check-in</p>
            <p className="text-xl font-semibold">Under 2 minutes</p>
          </div>
        </motion.div>
      </section>

      <section className="container pb-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }}>
                <Card className="card-lift border-primary/10">
                  <CardContent className="flex items-center justify-between p-5">
                    <div>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                      <p className="mt-1 text-2xl font-semibold">{stat.value}</p>
                    </div>
                    <span className="rounded-lg bg-primary/10 p-2 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="container py-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold">Our Services</h2>
            <p className="mt-2 text-muted-foreground">Everything your patient expects from a high-end dental clinic.</p>
          </div>
          <Button asChild variant="outline" className="hidden md:inline-flex">
            <Link href="/register">Start with Clinico</Link>
          </Button>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div key={service.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }}>
                <Card className="card-lift overflow-hidden border-primary/10">
                  <div className="relative">
                    <Image src={service.image} alt={service.title} width={1000} height={700} className="h-44 w-full object-cover" />
                    <div className="absolute right-3 top-3 rounded-lg bg-white/90 p-2 text-primary shadow-sm">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <CardHeader className="pb-3">
                    <CardTitle>{service.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 text-muted-foreground">{service.text}</CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="container pb-14">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            "https://images.unsplash.com/photo-1588776814546-ec7e6e9d2f92?auto=format&fit=crop&w=1000&q=80",
            "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80",
            "https://images.unsplash.com/photo-1643297654416-057b2510d2d9?auto=format&fit=crop&w=1000&q=80"
          ].map((image, index) => (
            <motion.div key={image} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.07 }}>
              <div className="overflow-hidden rounded-2xl border shadow-sm">
                <Image src={image} alt="Dental clinic gallery" width={1000} height={700} className="h-52 w-full object-cover transition-transform duration-500 hover:scale-105" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="container pb-20">
        <h2 className="mb-6 text-2xl font-semibold">What clinics say</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((text, index) => (
            <motion.div key={text} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }}>
              <Card className="card-lift border-primary/10">
                <CardContent className="flex items-start gap-3 p-6 text-muted-foreground">
                  <Star className="mt-0.5 h-5 w-5 text-amber-500" />
                  {text}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border bg-gradient-to-r from-primary/10 via-cyan-100/50 to-emerald-100/40 p-6 text-center">
          <h3 className="text-2xl font-semibold">Ready to run your clinic beautifully?</h3>
          <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">
            Get doctor and patient dashboards, appointments, records, and billing in one polished platform.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/register">Create Account</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/login">Login</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
