import Header from "../components/header";
import QuestionsList from "../questions-list";
import { getQuestionsPage } from "@/lib/questions";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

export default async function QaPage() {
  const { questions, hasMore } = await getQuestionsPage(0, PAGE_SIZE, "newest");

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12 flex-1">
        <header className="mb-8">
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
            Interactive Sandbox
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Live Q&amp;A</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Have a question? Put it forward. Upvote and sorting help surface the most crucial ones.
          </p>
        </header>
        <QuestionsList initialQuestions={questions} initialHasMore={hasMore} />
      </main>
    </>
  );
}
