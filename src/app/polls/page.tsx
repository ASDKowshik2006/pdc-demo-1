"use client";
import React, { useState, useEffect } from "react";
import Header from "../components/header";
import { useToast } from "../components/toast";
import { getVoterId } from "@/lib/voter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  BarChart3, 
  HelpCircle, 
  Clock, 
  Vote, 
  Users 
} from "lucide-react";

type PollOption = {
  id: string;
  optionText: string;
  votes: number;
};

type Poll = {
  id: string;
  title: string;
  creator: string | null;
  createdAt: string;
  options: PollOption[];
  totalVotes: number;
};

export default function PollsPage() {
  const { toast } = useToast();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [userVotes, setUserVotes] = useState<Record<string, string>>({}); // pollId -> optionId
  const [loadingPolls, setLoadingPolls] = useState(true);

  // Poll Form State
  const [title, setTitle] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch polls and user votes
  useEffect(() => {
    async function fetchPolls() {
      try {
        const voterId = getVoterId();
        const res = await fetch(`/api/polls?voterId=${voterId}`);
        if (res.ok) {
          const data = await res.json();
          setPolls(data.polls || []);
          setUserVotes(data.userVotes || {});
        } else {
          toast("Failed to load polls.", "error");
        }
      } catch (err) {
        toast("Network error loading polls.", "error");
      } finally {
        setLoadingPolls(false);
      }
    }

    fetchPolls();
    // Poll for updates every 10 seconds
    const interval = setInterval(fetchPolls, 10000);
    return () => clearInterval(interval);
  }, []);

  // Form handlers
  const handleAddOption = () => {
    if (options.length >= 6) {
      toast("Maximum 6 options allowed.", "info");
      return;
    }
    setOptions([...options, ""]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) {
      toast("Minimum 2 options required.", "info");
      return;
    }
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const handleSubmitPoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast("Poll title cannot be empty.", "info");
      return;
    }
    const cleanOptions = options.map(o => o.trim()).filter(o => o.length > 0);
    if (cleanOptions.length < 2) {
      toast("Please add at least 2 non-empty options.", "info");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          options: cleanOptions,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setPolls(prev => [created, ...prev]);
        setTitle("");
        setOptions(["", ""]);
        toast("Poll created successfully!", "success");
      } else {
        const err = await res.json();
        toast(err.error || "Failed to create poll.", "error");
      }
    } catch (err) {
      toast("Error creating poll.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Vote handler
  const handleVote = async (pollId: string, optionId: string) => {
    if (userVotes[pollId]) {
      toast("You have already voted on this poll!", "info");
      return;
    }

    // Optimistic UI update
    setUserVotes(prev => ({ ...prev, [pollId]: optionId }));
    setPolls(prev =>
      prev.map(poll => {
        if (poll.id === pollId) {
          return {
            ...poll,
            totalVotes: poll.totalVotes + 1,
            options: poll.options.map(opt =>
              opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
            ),
          };
        }
        return poll;
      })
    );

    try {
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          optionId,
          voterId: getVoterId(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        // Rollback
        setUserVotes(prev => {
          const updated = { ...prev };
          delete updated[pollId];
          return updated;
        });
        setPolls(prev =>
          prev.map(poll => {
            if (poll.id === pollId) {
              return {
                ...poll,
                totalVotes: poll.totalVotes - 1,
                options: poll.options.map(opt =>
                  opt.id === optionId ? { ...opt, votes: opt.votes - 1 } : opt
                ),
              };
            }
            return poll;
          })
        );

        if (errData.error === "already voted") {
          toast("You have already voted on this poll!", "error");
        } else {
          toast("Failed to register poll vote.", "error");
        }
      } else {
        toast("Vote registered successfully!", "success");
      }
    } catch (err) {
      // Rollback
      setUserVotes(prev => {
        const updated = { ...prev };
        delete updated[pollId];
        return updated;
      });
      setPolls(prev =>
        prev.map(poll => {
          if (poll.id === pollId) {
            return {
              ...poll,
              totalVotes: poll.totalVotes - 1,
              options: poll.options.map(opt =>
                opt.id === optionId ? { ...opt, votes: opt.votes - 1 } : opt
              ),
            };
          }
          return poll;
        })
      );
      toast("Network error registering vote.", "error");
    }
  };

  // Animation variants
  const listVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  } as const;

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12 flex-1">
        <header className="mb-8">
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
            Live Feedback
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Interactive Polls</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Create custom polls, gather insights, and view instantaneous vote breakdowns.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Create Poll Card */}
          <div className="md:col-span-1 rounded-2xl border border-border/80 bg-surface/50 p-4 backdrop-blur-sm shadow-sm">
            <h2 className="text-md font-bold text-foreground mb-4 flex items-center gap-1.5">
              <Vote className="h-4.5 w-4.5 text-brand" />
              Create a Poll
            </h2>
            <form onSubmit={handleSubmitPoll} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Poll Question</label>
                <textarea
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Which Next.js page router did you use?"
                  rows={2}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-1 focus:ring-brand transition-all resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Options</label>
                {options.map((opt, index) => (
                  <div key={index} className="flex gap-1.5 items-center">
                    <input
                      value={opt}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      disabled={isSubmitting}
                      className="flex-1 rounded-xl border border-border bg-background/50 px-3.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-1 focus:ring-brand transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(index)}
                      disabled={isSubmitting || options.length <= 2}
                      className="rounded-lg p-2 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddOption}
                  disabled={isSubmitting || options.length >= 6}
                  className="w-full mt-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-xs font-semibold text-muted-foreground hover:border-brand hover:text-brand transition-all cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Option
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !title.trim() || options.filter(o => o.trim()).length < 2}
                className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-brand-strong disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Launch Poll"
                )}
              </button>
            </form>
          </div>

          {/* Active Polls List */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-md font-bold text-foreground mb-2 flex items-center gap-1.5">
              <BarChart3 className="h-4.5 w-4.5 text-emerald-500" />
              Active Polls
            </h2>

            {loadingPolls ? (
              <div className="rounded-2xl border border-border/80 bg-surface/50 p-12 text-center backdrop-blur-sm flex flex-col items-center justify-center gap-3">
                <Loader2 className="h-7 w-7 animate-spin text-brand" />
                <p className="text-sm text-muted-foreground font-semibold">Loading polls...</p>
              </div>
            ) : polls.length > 0 ? (
              <motion.div
                variants={listVariants}
                initial="hidden"
                animate="show"
                className="space-y-4"
              >
                {polls.map((poll) => {
                  const hasVoted = !!userVotes[poll.id];
                  const votedOptionId = userVotes[poll.id];

                  return (
                    <motion.div
                      key={poll.id}
                      variants={itemVariants}
                      layoutId={poll.id}
                      className="rounded-2xl border border-border/80 bg-surface/40 backdrop-blur-sm p-5 shadow-sm transition-all hover:shadow-md hover:border-brand/10"
                    >
                      <h3 className="font-bold text-md text-foreground break-words whitespace-pre-wrap">
                        {poll.title}
                      </h3>
                      
                      <div className="mt-2.5 flex items-center gap-3 text-xs text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-brand" />
                          {poll.totalVotes} votes
                        </span>
                        <span className="h-1 w-1 rounded-full bg-border" />
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                          Live results
                        </span>
                      </div>

                      {/* Options */}
                      <div className="space-y-2.5">
                        {poll.options.map((option) => {
                          const optionVoteCount = option.votes;
                          const percent = poll.totalVotes > 0 
                            ? Math.round((optionVoteCount / poll.totalVotes) * 100) 
                            : 0;
                          const isVotedChoice = votedOptionId === option.id;

                          if (hasVoted) {
                            // Render votes results breakdown
                            return (
                              <div key={option.id} className="relative flex flex-col justify-center rounded-xl border border-border/60 bg-secondary/20 p-3 overflow-hidden">
                                {/* Percentage bar backing */}
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percent}%` }}
                                  transition={{ type: "spring", stiffness: 80, damping: 15 }}
                                  className={`absolute top-0 bottom-0 left-0 -z-10 ${
                                    isVotedChoice 
                                      ? "bg-brand/15 dark:bg-brand/20 border-r border-brand/20" 
                                      : "bg-secondary"
                                  }`}
                                />

                                <div className="flex items-center justify-between text-sm font-semibold relative z-10">
                                  <span className="flex items-center gap-1.5 text-foreground truncate pr-4">
                                    {isVotedChoice && (
                                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand fill-brand/10" />
                                    )}
                                    <span className="truncate">{option.optionText}</span>
                                  </span>
                                  <span className="shrink-0 text-muted-foreground text-xs flex gap-2 font-mono">
                                    <span>{percent}%</span>
                                    <span>({optionVoteCount} votes)</span>
                                  </span>
                                </div>
                              </div>
                            );
                          } else {
                            // Render clickable voting option buttons
                            return (
                              <button
                                key={option.id}
                                onClick={() => handleVote(poll.id, option.id)}
                                className="w-full flex items-center justify-start rounded-xl border border-border hover:border-brand/40 bg-background/50 hover:bg-brand-soft/20 px-4 py-3 text-sm font-semibold text-foreground transition-all cursor-pointer text-left"
                              >
                                {option.optionText}
                              </button>
                            );
                          }
                        })}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-12 text-center">
                <HelpCircle className="mx-auto h-8 w-8 text-muted-foreground/60 mb-2.5" />
                <p className="text-sm font-semibold text-foreground">No polls launched yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Launch the first poll using the panel on the left!
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
