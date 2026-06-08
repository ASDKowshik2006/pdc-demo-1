"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MessageSquare, BarChart3, Brain, ArrowRight, Zap, Sparkles, HelpCircle } from "lucide-react";

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.5, ease: "easeOut" } 
    },
  } as const;

  const features = [
    {
      icon: <HelpCircle className="h-6 w-6 text-brand" />,
      title: "Q&A Engine",
      description: "Ask questions instantly, upvote top queries, and keep track of live-moderated discussions.",
    },
    {
      icon: <BarChart3 className="h-6 w-6 text-emerald-500" />,
      title: "Interactive Polling",
      description: "Create quick polls, cast votes, and watch real-time results display with dynamic percentages.",
    },
    {
      icon: <Brain className="h-6 w-6 text-indigo-500" />,
      title: "AI Question Polishing",
      description: "Correct grammar and phrasing instantly with our integrated Google Gemini AI assistant.",
    },
    {
      icon: <Zap className="h-6 w-6 text-amber-500" />,
      title: "Real-Time Updates",
      description: "Enjoy fluid updates for upvotes, query modifications, and vote counts without reloading.",
    },
  ];

  return (
    <div className="flex-1 flex flex-col justify-between overflow-x-hidden bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.08),rgba(9,9,11,0))]">
      {/* Landing Header */}
      <nav className="mx-auto flex w-full max-w-5xl h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-strong to-brand text-white shadow-md shadow-brand/20">
            Q
          </span>
          <span>Quest<span className="text-brand">Flow</span></span>
        </div>
        <div>
          <Link
            href="/qa"
            className="flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-strong transition-colors"
          >
            Go to App <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 sm:py-24 text-center max-w-4xl mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-soft/50 px-3.5 py-1 text-xs font-semibold text-brand backdrop-blur-sm mb-6"
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            AI-Enhanced Interaction
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl font-extrabold sm:text-6xl tracking-tight bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text text-transparent leading-none"
          >
            Interactive Q&A and Polling <br />
            <span className="bg-gradient-to-r from-brand-strong via-brand to-indigo-500 bg-clip-text text-transparent">
              Elevated for Teams
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={itemVariants}
            className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed"
          >
            Ask structured questions, gather feedback with live polls, refine messages with built-in AI, and view instant results.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-col sm:flex-row gap-4"
          >
            <Link
              href="/qa"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground shadow-lg shadow-brand/20 hover:bg-brand-strong hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              Get Started
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/polls"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface/50 backdrop-blur-sm px-8 py-3.5 text-base font-semibold hover:bg-secondary transition-colors cursor-pointer"
            >
              Explore Polls
            </Link>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-20 w-full grid grid-cols-1 sm:grid-cols-2 gap-6 text-left"
        >
          {features.map((feat, index) => (
            <div
              key={index}
              className="group flex flex-col gap-3 rounded-2xl border border-border bg-surface/40 backdrop-blur-sm p-6 shadow-sm hover:shadow-md hover:border-brand/30 transition-all duration-300"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary group-hover:bg-brand-soft/50 transition-colors">
                {feat.icon}
              </div>
              <h3 className="font-semibold text-lg text-foreground">{feat.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-border bg-surface/20 py-6 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 QuestFlow. Designed for modern community interactions.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
