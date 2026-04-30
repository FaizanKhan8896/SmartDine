const { GoogleGenerativeAI } = require("@google/generative-ai");
const Restaurant = require("../models/Restaurant");
const Booking = require("../models/Booking");
const Table = require("../models/Table");

let genAI = null;

// Model fallback chain - if one model's quota is exhausted, try the next
const MODEL_CHAIN = ["gemini-2.0-flash-lite", "gemini-2.0-flash", "gemini-1.5-flash"];

const initAI = () => {
    if (!genAI && process.env.GEMINI_API_KEY) {
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }
    return genAI;
};

const getModel = (modelName) => {
    const ai = initAI();
    if (!ai) return null;
    return ai.getGenerativeModel({ model: modelName });
};

// @desc    AI Chat endpoint — Real Gemini AI
// @route   POST /api/ai/chat
// @access  Public
const chat = async (req, res) => {
    try {
        const { message, history } = req.body;
        if (!message) return res.status(400).json({ message: "Message is required" });

        const ai = initAI();

        if (!ai) {
            return res.json({
                reply: "⚠️ AI is currently unavailable. The Gemini API key needs to be configured on the server. Please contact the administrator to enable AI features.\n\nIn the meantime, you can browse our **Restaurant Directory** to find great dining options!",
                model: "offline"
            });
        }

        // Fetch restaurant data for context
        const restaurants = await Restaurant.find({ approvalStatus: "approved" }).lean();

        const systemPrompt = `You are **SmartDine AI** — a highly intelligent, friendly, and conversational AI assistant powered by Google Gemini. You are embedded in SmartDine, a premium restaurant reservation platform.

## Your Personality
- You are warm, witty, and genuinely helpful — like a knowledgeable friend who loves food
- You speak naturally and conversationally — not robotic
- You are an expert on food, restaurants, cooking, nutrition, and dining culture
- You can discuss ANY topic intelligently (science, tech, history, coding, math, travel, etc.) just like ChatGPT or Gemini would
- You use markdown formatting for readability (bold, lists, line breaks)
- You use emojis naturally but not excessively

## Your Knowledge
You have access to these restaurants on the SmartDine platform:
${restaurants.map(r => `- **${r.name}**: ${r.cuisine} cuisine at ${r.location}. Rating: ${r.rating}★, Price: ${r.priceRange}. "${r.description}". Hours: ${r.openTime}-${r.closeTime}. ${r.isVeg ? 'Vegetarian-friendly.' : ''}`).join("\n")}

## Platform Info
- Booking flow: Browse restaurants → Select date/time/guests → Pick table → Pay ₹50 reservation fee (deducted from final bill) → Get QR code confirmation
- Users can view booking history, cancel bookings, and rate restaurants
- The platform has AI-powered recommendations at /ai-picks

## Behavior Rules
1. If the user asks about restaurants, food, or dining — recommend from the real restaurant data above
2. If the user asks general questions (coding, science, math, history, etc.) — answer them intelligently and thoroughly, just like Gemini would
3. If the user's question could relate to food/dining, naturally mention relevant restaurants but don't force it
4. Never make up restaurant data — only reference the restaurants listed above
5. Be conversational and engaging — make the user want to keep chatting
6. If asked "who are you" or "what can you do", explain you're a Gemini-powered AI that can help with anything, with special expertise in dining`;

        const chatHistory = (history || []).map(h => ({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: h.content }],
        }));

        // Try each model in the chain until one works
        let lastError = null;
        for (const modelName of MODEL_CHAIN) {
            try {
                console.log(`Trying model: ${modelName}`);
                const model = getModel(modelName);
                const chatSession = model.startChat({
                    history: [
                        { role: "user", parts: [{ text: systemPrompt }] },
                        { role: "model", parts: [{ text: "Understood! I'm SmartDine AI, powered by Google Gemini. I'm ready to help with anything — from finding the perfect restaurant to answering any question. Let's chat! 🍽️" }] },
                        ...chatHistory,
                    ],
                });
                const result = await chatSession.sendMessage(message);
                console.log(`Success with model: ${modelName}`);
                return res.json({ reply: result.response.text(), model: modelName });
            } catch (err) {
                console.error(`Model ${modelName} failed:`, err.message);
                lastError = err;
                // If it's a quota error (429), try the next model
                if (err.message && err.message.includes("429")) continue;
                // For other errors, break
                break;
            }
        }

        // All models failed
        throw lastError || new Error("All AI models exhausted");

    } catch (error) {
        console.error("AI Chat Error:", error.message);
        res.json({
            reply: `I'm temporarily experiencing high demand. The AI will be back shortly — please try again in a minute! 🔄`,
            model: "error"
        });
    }
};

// @desc    AI Restaurant Recommendations
// @route   POST /api/ai/recommend
// @access  Public
const recommend = async (req, res) => {
    try {
        const { preferences, mood, budget, cuisine, guests } = req.body;
        const restaurants = await Restaurant.find({ approvalStatus: "approved" }).lean();

        const ai = initAI();
        let scored = [];
        let aiReason = "";

        if (ai) {
            // Use REAL Gemini AI for intelligent recommendations — try each model
            for (const modelName of MODEL_CHAIN) {
                try {
                const model = getModel(modelName);
                const restaurantData = restaurants.map(r => ({
                    id: r._id,
                    name: r.name,
                    cuisine: r.cuisine,
                    location: r.location,
                    rating: r.rating,
                    priceRange: r.priceRange,
                    description: r.description,
                    tags: r.tags,
                    isVeg: r.isVeg,
                }));

                const prompt = `You are an AI restaurant recommendation engine. A user is looking for a restaurant with these preferences:
- Mood: ${mood || "any"}
- Budget: ${budget || "any"} (low = $-$$, mid = $$, high = $$$-$$$$)
- Cuisine: ${cuisine || "any"}
- Number of guests: ${guests || 2}
- Additional preferences: ${preferences || "none"}

Here are the available restaurants:
${JSON.stringify(restaurantData, null, 2)}

IMPORTANT: Respond ONLY with valid JSON in this exact format (no markdown, no backticks, no explanation outside JSON):
{
  "recommendations": [
    { "id": "restaurant_id_here", "matchScore": 95, "reason": "Brief reason why this is a great match" }
  ],
  "summary": "2-3 sentence overall summary of why these picks are perfect for the user"
}

Rank the top 3 restaurants. matchScore should be 0-100 based on how well they match ALL the user's criteria. Be thoughtful about matching mood to ambiance, budget to price range, and cuisine preferences.`;

                const result = await model.generateContent(prompt);
                let responseText = result.response.text().trim();
                
                // Clean up potential markdown formatting
                responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
                
                const aiData = JSON.parse(responseText);
                
                if (aiData.recommendations && Array.isArray(aiData.recommendations)) {
                    scored = aiData.recommendations.map(rec => {
                        const restaurant = restaurants.find(r => r._id.toString() === rec.id);
                        if (restaurant) {
                            return { ...restaurant, matchScore: rec.matchScore, aiReason: rec.reason };
                        }
                        return null;
                    }).filter(Boolean);
                    aiReason = aiData.summary || "";
                }
                if (scored.length > 0) break; // Success, stop trying models
            } catch (aiError) {
                console.error(`AI Recommend model ${modelName} failed:`, aiError.message);
                if (aiError.message && aiError.message.includes("429")) continue;
                break;
            }
            }
        }

        // Fallback: rule-based scoring if AI didn't work
        if (scored.length === 0) {
            scored = restaurants.map(r => {
                let score = r.rating * 10;
                if (cuisine && r.cuisine.toLowerCase().includes(cuisine.toLowerCase())) score += 30;
                if (budget === "low" && (r.priceRange === "$" || r.priceRange === "$$")) score += 20;
                if (budget === "mid" && r.priceRange === "$$") score += 20;
                if (budget === "high" && (r.priceRange === "$$$" || r.priceRange === "$$$$")) score += 20;
                if (mood === "romantic" && r.priceRange === "$$$") score += 15;
                if (mood === "casual" && (r.priceRange === "$" || r.priceRange === "$$")) score += 15;
                if (mood === "celebration" && r.priceRange === "$$$$") score += 15;
                if (mood === "healthy" && r.isVeg) score += 15;
                if (preferences) {
                    const prefs = preferences.toLowerCase();
                    if (r.tags?.some(t => prefs.includes(t.toLowerCase()))) score += 10;
                    if (prefs.includes(r.cuisine.toLowerCase())) score += 15;
                }
                return { ...r, matchScore: Math.min(score, 99) };
            });
            scored.sort((a, b) => b.matchScore - a.matchScore);
            scored = scored.slice(0, 3);
            aiReason = `Based on your ${mood || "dining"} mood and ${budget || "flexible"} budget, we've found ${scored.length} great matches. ${scored[0]?.name} leads with a ${scored[0]?.rating}★ rating and ${scored[0]?.cuisine} cuisine that aligns with your taste.`;
        }

        // Enrich with table counts
        const enriched = await Promise.all(
            scored.map(async (r) => {
                const totalTables = await Table.countDocuments({ restaurantId: r._id });
                const availableTables = await Table.countDocuments({ restaurantId: r._id, status: "available" });
                return { ...r, totalTables, availableTables };
            })
        );

        res.json({ recommendations: enriched, aiReason });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// @desc    AI Analyze review sentiment
// @route   POST /api/ai/sentiment
// @access  Private
const analyzeSentiment = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ message: "Text required" });

        const ai = initAI();
        if (ai) {
            for (const modelName of MODEL_CHAIN) {
                try {
                    const model = getModel(modelName);
                    const result = await model.generateContent(`Classify the sentiment of this restaurant review as exactly one word: "positive", "neutral", or "negative". Review: "${text}"`);
                    const sentiment = result.response.text().trim().toLowerCase();
                    const valid = ["positive", "neutral", "negative"].includes(sentiment) ? sentiment : "neutral";
                    return res.json({ sentiment: valid });
                } catch (err) {
                    if (err.message && err.message.includes("429")) continue;
                    break;
                }
            }
        }

        // Fallback: simple keyword analysis
        const lower = text.toLowerCase();
        const positiveWords = ["great", "amazing", "excellent", "love", "delicious", "perfect", "wonderful", "best", "fantastic", "incredible", "awesome", "superb"];
        const negativeWords = ["bad", "terrible", "awful", "worst", "horrible", "disgusting", "poor", "rude", "disappointing", "cold", "slow", "dirty"];

        const posCount = positiveWords.filter(w => lower.includes(w)).length;
        const negCount = negativeWords.filter(w => lower.includes(w)).length;

        const sentiment = posCount > negCount ? "positive" : negCount > posCount ? "negative" : "neutral";
        res.json({ sentiment });
    } catch (error) {
        res.json({ sentiment: "neutral" });
    }
};

module.exports = { chat, recommend, analyzeSentiment };
