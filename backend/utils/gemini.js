const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const PRIMARY_MODEL = "gemini-2.5-flash";
// gemini-1.5-flash has been retired, so fall back to the lighter 2.5 model.
const FALLBACK_MODEL = "gemini-2.5-flash-lite";

const primaryModel = genAI.getGenerativeModel({ model: PRIMARY_MODEL });
const fallbackModel = genAI.getGenerativeModel({ model: FALLBACK_MODEL });

// Overloaded / rate-limited / transient server errors are worth one retry on
// the fallback model. Bad requests (400) and auth errors are not.
const isRetryable = (err) => {
    if ([429, 500, 503].includes(err?.status)) return true;
    return /\b(429|500|503)\b|overloaded|unavailable/i.test(err?.message || "");
};

// Accepts anything `generateContent` accepts: a prompt string, an array of
// parts, or a full request ({ contents, systemInstruction, tools, generationConfig, ... }).
async function generateWithFallback(contents) {
    try {
        return await primaryModel.generateContent(contents);
    } catch (err) {
        if (isRetryable(err)) {
            console.warn(`${PRIMARY_MODEL} failed (${err.status || err.message}), retrying with ${FALLBACK_MODEL}...`);
            return await fallbackModel.generateContent(contents);
        }
        throw err;
    }
}

module.exports = { generateWithFallback };
