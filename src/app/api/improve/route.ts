import { GoogleGenerativeAI } from "@google/generative-ai";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    if (!question || !question.trim()) {
      return Response.json({ error: "Question is empty" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      const genAI = new GoogleGenerativeAI(apiKey);
      // Using gemini-1.5-flash which is standard and fast
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `You are a writing assistant. Correct any grammar errors, improve the clarity, and make the following question sound professional and concise. Keep it as a question. Output ONLY the improved question and absolutely nothing else. No explanation, no intro, no surrounding quotes.\n\nQuestion: "${question.trim()}"`;

      const result = await model.generateContent(prompt);
      let improvedText = result.response.text().trim();
      
      // Clean up surrounding quotes if any
      improvedText = improvedText.replace(/^["']|["']$/g, "").trim();

      return Response.json({ improved: improvedText, isMock: false });
    }

    // Heuristic fallback if API key is not configured
    let improved = question.trim();
    
    // Capitalize first letter
    improved = improved.charAt(0).toUpperCase() + improved.slice(1);
    
    // Ensure it ends with a question mark
    if (!improved.endsWith("?") && !improved.endsWith(".") && !improved.endsWith("!")) {
      improved += "?";
    }

    // Perform common replacements
    const replacements: { [key: string]: string } = {
      "postgres": "PostgreSQL",
      "fts": "full-text search",
      "ssr": "Server-Side Rendering (SSR)",
      "csr": "Client-Side Rendering (CSR)",
      "nextjs": "Next.js",
      "vercel": "Vercel",
      "supabase": "Supabase",
      "api": "API",
      "react": "React",
      "db": "database",
      "cant": "cannot",
      "dont": "do not",
      "whats": "what's",
      "howto": "how to",
      "javascript": "JavaScript",
      "typescript": "TypeScript",
      "tailwind": "Tailwind CSS",
    };

    // Replace terms (case-insensitive word boundaries)
    Object.keys(replacements).forEach((key) => {
      const regex = new RegExp(`\\b${key}\\b`, "gi");
      improved = improved.replace(regex, replacements[key]);
    });

    // Simulated short delay to show loading state
    await new Promise((resolve) => setTimeout(resolve, 800));

    return Response.json({ improved, isMock: true });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
