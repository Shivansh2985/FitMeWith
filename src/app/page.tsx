"use client";

import Image from "next/image";
import Link from "next/link";
import { SignInButton, SignUpButton, useAuth } from "@clerk/nextjs";
import { motion } from "framer-motion";
import {
  Activity,
  Apple,
  Brain,
  Fingerprint,
  Footprints,
  LineChart,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const fade = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.05 * i, duration: 0.5, ease: "easeOut" as const },
  }),
};

const features = [
  {
    title: "Clerk + biometrics",
    desc: "Google sign-in and passkeys / fingerprint via Clerk security settings.",
    icon: Fingerprint,
  },
  {
    title: "AI meal intelligence",
    desc: "Describe roti, paneer, shakes — Gemini parses macros and daily totals.",
    icon: Apple,
  },
  {
    title: "Cut, bulk & maintenance",
    desc: "Formulas plus Gemini coaching for veg or non-veg meal ideas.",
    icon: Brain,
  },
  {
    title: "Steps & burn",
    desc: "Log steps and cardio; MET-based burn adapts to your weight.",
    icon: Footprints,
  },
  {
    title: "Charts & streak points",
    desc: "Real data charts for intake, burn, and a points system that rewards consistency.",
    icon: LineChart,
  },
  {
    title: "Workout lab",
    desc: "Pick an activity, set minutes — instant calorie burn estimates.",
    icon: Activity,
  },
];

function AuthActions() {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded) {
    return (
      <div className="flex gap-2">
        <div className="h-9 w-20 animate-pulse rounded-xl bg-muted" />
        <div className="h-9 w-24 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }
  if (isSignedIn) {
    return (
      <Button asChild size="sm" className="rounded-xl">
        <Link href="/dashboard">Dashboard</Link>
      </Button>
    );
  }
  return (
    <>
      <SignInButton mode="modal">
        <Button variant="ghost" size="sm" className="rounded-xl">
          Sign in
        </Button>
      </SignInButton>
      <SignUpButton mode="modal">
        <Button size="sm" className="rounded-xl">
          Join free
        </Button>
      </SignUpButton>
    </>
  );
}

function HeroCtas() {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded) return null;
  if (isSignedIn) {
    return (
      <Button asChild size="lg" className="rounded-2xl px-8">
        <Link href="/dashboard">Open dashboard</Link>
      </Button>
    );
  }
  return (
    <>
      <SignUpButton mode="modal">
        <Button size="lg" className="rounded-2xl px-8">
          Start with Google
        </Button>
      </SignUpButton>
      <SignInButton mode="modal">
        <Button variant="outline" size="lg" className="rounded-2xl">
          I have an account
        </Button>
      </SignInButton>
    </>
  );
}

function FooterCta() {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded) return null;
  if (isSignedIn) {
    return (
      <Button asChild size="lg" className="rounded-2xl">
        <Link href="/dashboard">Go to app</Link>
      </Button>
    );
  }
  return (
    <SignUpButton mode="modal">
      <Button size="lg" className="rounded-2xl">
        Create account
      </Button>
    </SignUpButton>
  );
}

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 mesh-bg opacity-25" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <motion.span
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="font-display text-xl font-black tracking-tight text-gradient"
        >
          FitWithMe
        </motion.span>
        <div className="flex items-center gap-2">
          <AuthActions />
        </div>
      </header>

      <section className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-20 pt-4 md:grid-cols-2 md:items-center md:pt-12">
        <div>
          <motion.div
            custom={0}
            initial="hidden"
            animate="show"
            variants={fade}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Mobile-first · Gemini-powered
          </motion.div>
          <motion.h1
            custom={1}
            initial="hidden"
            animate="show"
            variants={fade}
            className="font-display text-4xl font-black leading-[1.1] tracking-tight md:text-5xl lg:text-6xl"
          >
            Your pocket{" "}
            <span className="text-gradient">fitness software</span> — train,
            track, level up.
          </motion.h1>
          <motion.p
            custom={2}
            initial="hidden"
            animate="show"
            variants={fade}
            className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg"
          >
            Maintenance calories, smart cuts and bulks, BMI, meal logging with
            macro breakdowns, steps, cardio burn, live charts, and themes that
            feel premium on every screen.
          </motion.p>
          <motion.div
            custom={3}
            initial="hidden"
            animate="show"
            variants={fade}
            className="mt-8 flex flex-wrap gap-3"
          >
            <HeroCtas />
          </motion.div>
        </div>

        <motion.div
          custom={4}
          initial="hidden"
          animate="show"
          variants={fade}
          className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-border/60 shadow-2xl shadow-primary/10 md:aspect-square"
        >
          <video
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            poster="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80"
          >
            <source
              src="https://assets.mixkit.co/videos/preview/mixkit-woman-doing-squats-4801-large.mp4"
              type="video/mp4"
            />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex gap-3">
            <div className="glass flex flex-1 flex-col rounded-2xl p-3">
              <p className="text-xs text-muted-foreground">Today</p>
              <p className="font-display text-2xl font-bold text-gradient">
                1,842
              </p>
              <p className="text-xs text-muted-foreground">kcal tracked</p>
            </div>
            <div className="glass flex flex-1 flex-col rounded-2xl p-3">
              <p className="text-xs text-muted-foreground">Points</p>
              <p className="font-display text-2xl font-bold">+120</p>
              <p className="text-xs text-muted-foreground">streak bonus</p>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-display text-2xl font-bold md:text-3xl"
        >
          Built for real routines
        </motion.h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 * i }}
            >
              <Card className="h-full border-border/50 transition-transform hover:-translate-y-0.5">
                <CardContent className="flex flex-col gap-3 pt-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-t border-border/60 bg-muted/20 py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 md:grid-cols-2">
          <div className="relative aspect-video overflow-hidden rounded-3xl border border-border/60">
            <Image
              src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80"
              alt="Training"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority={false}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-transparent" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold md:text-3xl">
              Four handcrafted themes
            </h2>
            <p className="mt-3 text-muted-foreground">
              Nebula, Aurora, Ember, and Moss — switch anytime. Your choice syncs
              when MongoDB is connected.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li>• Fluid motion with Framer Motion</li>
              <li>• Shadcn-style primitives + glass panels</li>
              <li>• Charts from your real logged data</li>
            </ul>
            <div className="mt-8">
              <FooterCta />
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 py-10 text-center text-sm text-muted-foreground">
        <p>FitWithMe — train smarter, not louder.</p>
      </footer>
    </div>
  );
}
