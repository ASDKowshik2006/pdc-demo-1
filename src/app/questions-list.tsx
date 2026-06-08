"use client";
import { useState, useEffect } from "react";
import { getVoterId } from "@/lib/voter";
import { useToast } from "@/app/components/toast";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowUp, 
  Search, 
  Sparkles, 
  Loader2, 
  SlidersHorizontal, 
  ArrowUpDown, 
  User, 
  Check, 
  HelpCircle,
  Clock
} from "lucide-react";

type Question = {
  id: string;
  body: string;
  author: string | null;
  votes: number;
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "alpha-asc", label: "Alphabetical Order (A–Z)" },
  { value: "alpha-desc", label: "Alphabetical Order (Z–A)" },
  { value: "votes-asc", label: "Vote Count Ascending" },
  { value: "votes-desc", label: "Vote Count Descending" },
];

export default function QuestionsList({
  initialQuestions,
  initialHasMore,
}: {
  initialQuestions: Question[];
  initialHasMore: boolean;
}) {
  const { toast } = useToast();
  const [questions, setQuestions] = useState(initialQuestions);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [improving, setImproving] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  // Debounced search: triggers on query or sorting changes
  useEffect(() => {
    const id = setTimeout(async () => {
      const url = query
        ? `/api/questions?q=${encodeURIComponent(query)}&sortBy=${sortBy}`
        : `/api/questions?sortBy=${sortBy}`;
      const res = await fetch(url);
      const data = await res.json();
      setQuestions(data.questions);
      setHasMore(data.hasMore);
    }, 300);

    return () => clearTimeout(id);
  }, [query, sortBy]);

  async function submit() {
    if (!draft.trim()) return;
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft }),
      });
      if (res.ok) {
        const created = await res.json();
        setQuestions((qs) => [{ ...created, votes: 0 }, ...qs]);
        setDraft("");
        toast("Question posted successfully!", "success");
      } else {
        toast("Failed to submit question.", "error");
      }
    } catch (err) {
      toast("Error submitting question.", "error");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function upvote(id: string) {
    if (votedIds.includes(id)) {
      toast("You have already upvoted this question!", "info");
      return;
    }

    // Optimistic UI updates
    setQuestions((qs) =>
      qs.map((q) => (q.id === id ? { ...q, votes: q.votes + 1 } : q))
    );
    setVotedIds((prev) => [...prev, id]);

    try {
      const res = await fetch(`/api/questions/${id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voterId: getVoterId() }),
      });

      if (!res.ok) {
        const errData = await res.json();
        // Rollback
        setQuestions((qs) =>
          qs.map((q) => (q.id === id ? { ...q, votes: q.votes - 1 } : q))
        );
        setVotedIds((prev) => prev.filter((vId) => vId !== id));

        if (errData.error === "already voted") {
          toast("You have already voted on this question!", "error");
        } else {
          toast("Failed to upvote question.", "error");
        }
      } else {
        toast("Upvote registered!", "success");
      }
    } catch (err) {
      // Rollback
      setQuestions((qs) =>
        qs.map((q) => (q.id === id ? { ...q, votes: q.votes - 1 } : q))
      );
      setVotedIds((prev) => prev.filter((vId) => vId !== id));
      toast("Network error registering vote.", "error");
    }
  }

  async function loadMore() {
    setLoading(true);
    const url = query
      ? `/api/questions?q=${encodeURIComponent(query)}&offset=${questions.length}&sortBy=${sortBy}`
      : `/api/questions?offset=${questions.length}&sortBy=${sortBy}`;
    const res = await fetch(url);
    const data = await res.json();
    setQuestions((qs) => [...qs, ...data.questions]);
    setHasMore(data.hasMore);
    setLoading(false);
  }

  async function improveQuestion() {
    if (!draft.trim()) {
      toast("Please type a question first before improving.", "info");
      return;
    }
    setImproving(true);
    try {
      const res = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: draft }),
      });
      if (res.ok) {
        const data = await res.json();
        setDraft(data.improved);
        if (data.isMock) {
          toast("Simulated AI refinement applied. Set GEMINI_API_KEY for real Gemini AI.", "info");
        } else {
          toast("Question polished by Gemini AI!", "success");
        }
      } else {
        toast("Failed to refine question.", "error");
      }
    } catch (err) {
      toast("Error communicating with AI service.", "error");
    } finally {
      setImproving(false);
    }
  }

  // Animation variants
  const listContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 16 } },
  } as const;

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? "Sort";

  return (
    <div className="space-y-6">
      {/* Ask Box */}
      <div className="rounded-2xl border border-border/80 bg-surface/50 p-4 backdrop-blur-sm shadow-sm">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 flex items-center">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isSubmitting && submit()}
              placeholder="Ask a question..."
              disabled={isSubmitting || improving}
              className="w-full rounded-xl border border-border bg-background/50 pl-4 pr-11 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-1 focus:ring-brand disabled:opacity-60 transition-all"
            />
            <button
              onClick={improveQuestion}
              disabled={improving || isSubmitting}
              className="absolute right-3 p-1.5 rounded-lg text-muted-foreground hover:text-brand hover:bg-secondary disabled:opacity-50 transition-colors cursor-pointer"
              title="Improve with AI"
            >
              {improving ? (
                <Loader2 className="h-4 w-4 animate-spin text-brand" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
            </button>
          </div>
          <button
            onClick={submit}
            disabled={isSubmitting || improving || !draft.trim()}
            className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-brand-strong disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Ask Question"
            )}
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {/* Search */}
        <div className="relative w-full flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions..."
            className="w-full rounded-xl border border-border bg-surface/50 pl-10 pr-4 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-1 focus:ring-brand transition-all"
          />
        </div>

        {/* Sorting Button & Custom Popover */}
        <div className="relative w-full sm:w-auto shrink-0">
          <button
            onClick={() => setIsSortOpen(!isSortOpen)}
            className="w-full flex items-center justify-between gap-2.5 rounded-xl border border-border bg-surface/50 px-4 py-2.5 text-sm font-semibold hover:bg-secondary transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2 text-foreground">
              <SlidersHorizontal className="h-4 w-4 text-brand" />
              <span className="truncate max-w-[150px]">{currentSortLabel}</span>
            </span>
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          <AnimatePresence>
            {isSortOpen && (
              <>
                {/* Overlay backdrop to close */}
                <div 
                  className="fixed inset-0 z-10 cursor-default" 
                  onClick={() => setIsSortOpen(false)} 
                />
                
                {/* Dropdown Box */}
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 4, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-1 z-20 w-full sm:w-64 rounded-xl border border-border bg-surface p-1.5 shadow-lg backdrop-blur-sm"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setSortBy(opt.value);
                        setIsSortOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                        sortBy === opt.value
                          ? "bg-brand/10 text-brand"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.value && <Check className="h-4 w-4" />}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Hydration indicator */}
      {!hydrated && (
        <div className="flex items-center justify-center py-2 text-xs text-muted-foreground gap-1.5">
          <Loader2 className="h-3 w-3 animate-spin" />
          Setting up sandbox...
        </div>
      )}

      {/* Questions list */}
      <AnimatePresence mode="popLayout">
        {questions.length > 0 ? (
          <motion.ul
            variants={listContainerVariants}
            initial="hidden"
            animate="show"
            className="space-y-3"
          >
            {questions.map((q) => (
              <motion.li
                key={q.id}
                variants={itemVariants}
                layoutId={q.id}
                className="group flex items-start gap-4 rounded-2xl border border-border/80 bg-surface/40 backdrop-blur-sm p-4 shadow-sm transition-all hover:shadow-md hover:border-brand/20"
              >
                {/* Upvote Button */}
                <button
                  onClick={() => upvote(q.id)}
                  className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl border px-3 py-2 transition-all cursor-pointer ${
                    votedIds.includes(q.id)
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-border text-muted-foreground hover:border-brand/40 hover:bg-brand-soft/40 hover:text-brand"
                  }`}
                >
                  <ArrowUp className="h-4 w-4" />
                  <span className="text-sm font-semibold leading-none tabular-nums">
                    {q.votes}
                  </span>
                </button>

                {/* Content */}
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-foreground leading-relaxed break-words whitespace-pre-line">
                    {q.body}
                  </p>
                  
                  {/* Author / Metadata */}
                  <div className="mt-2.5 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {q.author || "Anonymous"}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-border" />
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Live
                    </span>
                  </div>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-dashed border-border p-10 text-center"
          >
            <HelpCircle className="mx-auto h-8 w-8 text-muted-foreground/60 mb-2.5" />
            <p className="text-sm font-semibold text-foreground">No questions found</p>
            <p className="text-xs text-muted-foreground mt-1">
              {query ? "Try adjusting your search query." : "Be the first to ask a question!"}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pagination Load More */}
      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            onClick={loadMore}
            disabled={loading}
            className="rounded-xl border border-border bg-surface/50 px-6 py-2.5 text-sm font-semibold hover:border-brand hover:text-brand disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Load More Questions"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
