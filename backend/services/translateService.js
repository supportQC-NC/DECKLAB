// backend/services/translateService.js — traduction FR → EN du contenu
// (IDEA-026) : brouillons générés par l'IA, relus par l'admin avant de servir
// le public anglophone. JSON strict, structure et markdown préservés.
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5";

const callClaude = async (prompt, maxTokens) => {
  if (!process.env.CLAUDE_KEY) {
    const error = new Error("Service IA non configuré (CLAUDE_KEY manquante côté serveur)");
    error.statusCode = 503;
    throw error;
  }
  const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }],
  });
  if (response.stop_reason === "refusal") {
    const error = new Error("L'IA a refusé cette demande.");
    error.statusCode = 422;
    throw error;
  }
  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();
  // Tolère un éventuel bloc ```json … ```
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    const error = new Error("Réponse IA illisible — relancez la traduction");
    error.statusCode = 502;
    throw error;
  }
};

const RULES = `Règles impératives :
- Traduis du français vers un anglais naturel et professionnel (public DJ international).
- Conserve EXACTEMENT la structure markdown (titres, listes, blocs de code, blocs \`\`\`structure, gras/italique).
- Ne traduis PAS les termes techniques DJ consacrés (cue, drop, backspin, scratch…).
- Pour les QCM : conserve l'ORDRE EXACT des options (la bonne réponse est repérée par sa position).
- N'ajoute, ne retire et ne résume RIEN.
- Réponds UNIQUEMENT avec le JSON demandé, sans commentaire ni bloc de code.`;

// Traduit un cours complet (titre, description, acquis, leçons, QCM).
export const translateCourse = async (course) => {
  const payload = {
    title: course.title,
    description: course.description || "",
    outcomes: course.outcomes || [],
    lessons: course.lessons.map((lesson) => ({
      title: lesson.title,
      content: lesson.content,
      quiz: (lesson.quiz || []).map((q) => ({
        question: q.question,
        options: q.options,
        explanation: q.explanation || "",
      })),
    })),
  };
  const prompt = `Tu es traducteur professionnel FR→EN spécialisé en pédagogie musicale et DJing.

${RULES}

Traduis ce cours (JSON) et réponds avec un JSON de MÊME STRUCTURE (title, description, outcomes, lessons[].title, lessons[].content, lessons[].quiz[].question/options/explanation) :

${JSON.stringify(payload)}`;
  const result = await callClaude(prompt, 60000);
  if (!result?.title || !Array.isArray(result.lessons) || result.lessons.length !== course.lessons.length) {
    const error = new Error("Traduction incomplète — relancez");
    error.statusCode = 502;
    throw error;
  }
  return result;
};

// Traduit un article de blog (titre, extrait, contenu markdown).
export const translateArticle = async (article) => {
  const prompt = `Tu es traducteur professionnel FR→EN (presse musicale / DJing).

${RULES}

Traduis cet article (JSON) et réponds avec un JSON de MÊME STRUCTURE (title, excerpt, content) :

${JSON.stringify({
    title: article.title,
    excerpt: article.excerpt || "",
    content: article.content,
  })}`;
  const result = await callClaude(prompt, 30000);
  if (!result?.title || !result?.content) {
    const error = new Error("Traduction incomplète — relancez");
    error.statusCode = 502;
    throw error;
  }
  return result;
};
