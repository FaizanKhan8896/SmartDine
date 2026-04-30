const { GoogleGenerativeAI } = require("@google/generative-ai");
const Restaurant = require("../models/Restaurant");
const Booking = require("../models/Booking");
const Table = require("../models/Table");

let genAI = null;
let model = null;

const initAI = () => {
    if (!genAI && process.env.GEMINI_API_KEY) {
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    }
    return model;
};

// Fallback AI when no API key is set — uses smart rule-based logic
const fallbackChat = async (message, restaurants) => {
    const msg = message.toLowerCase();
    const restNames = restaurants.map(r => r.name);
    const cuisines = [...new Set(restaurants.map(r => r.cuisine))];

    if (msg.includes("recommend") || msg.includes("suggest") || msg.includes("what should")) {
        const top = restaurants.sort((a, b) => b.rating - a.rating).slice(0, 3);
        return `Based on our top ratings, I'd recommend:\n\n${top.map((r, i) => `${i + 1}. **${r.name}** — ${r.cuisine} cuisine, rated ★${r.rating} at ${r.location}`).join("\n")}\n\nWould you like me to help you book a table at any of these?`;
    }

    if (msg.includes("veg") && !msg.includes("non")) {
        const vegPlaces = restaurants.filter(r => r.isVeg);
        if (vegPlaces.length > 0) {
            return `Great choice! Here are our vegetarian-friendly restaurants:\n\n${vegPlaces.map(r => `• **${r.name}** — ${r.cuisine} at ${r.location} (★${r.rating})`).join("\n")}\n\nAll of these have excellent vegetarian options!`;
        }
        return "We have several restaurants with vegetarian options. Try browsing our Restaurant Directory and use the Vegan filter!";
    }

    if (msg.includes("book") || msg.includes("reserv") || msg.includes("table")) {
        return "To book a table:\n\n1. Browse our **Restaurant Directory**\n2. Select a restaurant you love\n3. Choose your **date, time, and guests**\n4. Pick an available table\n5. Confirm with the ₹50 reservation fee\n\nYour booking is instantly confirmed with a QR code! Need help picking a restaurant?";
    }

    if (msg.includes("cancel")) {
        return "To cancel a booking:\n\n1. Go to **My Bookings** from the menu\n2. Find the booking you want to cancel\n3. Click the **Cancel** button\n\nCancellations are processed instantly. Is there anything else I can help with?";
    }

    if (msg.includes("cuisine") || msg.includes("type") || msg.includes("kind")) {
        return `We feature ${cuisines.length} cuisine types:\n\n${cuisines.map(c => `• **${c}**`).join("\n")}\n\nWhich cuisine interests you? I can recommend the best options!`;
    }

    if (msg.includes("price") || msg.includes("cheap") || msg.includes("budget") || msg.includes("expensive")) {
        const budget = restaurants.filter(r => r.priceRange === "$" || r.priceRange === "$$");
        const premium = restaurants.filter(r => r.priceRange === "$$$" || r.priceRange === "$$$$");
        return `We have options for every budget:\n\n💰 **Budget-Friendly ($ - $$):** ${budget.map(r => r.name).join(", ")}\n💎 **Premium ($$$+):** ${premium.map(r => r.name).join(", ")}\n\nWhat's your preference?`;
    }

    const matchedCuisine = cuisines.find(c => msg.includes(c.toLowerCase()));
    if (matchedCuisine) {
        const matches = restaurants.filter(r => r.cuisine.toLowerCase() === matchedCuisine.toLowerCase());
        return `Here are our **${matchedCuisine}** restaurants:\n\n${matches.map(r => `• **${r.name}** at ${r.location} — ★${r.rating}, ${r.priceRange}`).join("\n")}\n\nWant me to help you book at one of these?`;
    }

    const matchedRest = restaurants.find(r => msg.includes(r.name.toLowerCase()));
    if (matchedRest) {
        return `**${matchedRest.name}** is a fantastic choice!\n\n📍 ${matchedRest.location}\n🍴 ${matchedRest.cuisine} cuisine\n⭐ ${matchedRest.rating} rating (${matchedRest.numReviews} reviews)\n💰 ${matchedRest.priceRange}\n⏰ ${matchedRest.openTime} - ${matchedRest.closeTime}\n\n${matchedRest.description}\n\nShall I help you book a table?`;
    }

    if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
        return "Hello! 👋 Welcome to SmartDine AI! I'm here to help you:\n\n• **Find restaurants** matching your taste\n• **Get personalized recommendations**\n• **Guide you through booking**\n• **Answer any questions**\n\nWhat are you in the mood for today?";
    }

    if (msg.includes("hour") || msg.includes("open") || msg.includes("close") || msg.includes("time")) {
        return `Here are our restaurant hours:\n\n${restaurants.map(r => `• **${r.name}**: ${r.openTime} - ${r.closeTime}`).join("\n")}\n\nAll times are in local time. Would you like to make a reservation?`;
    }

    return `I'd love to help you find the perfect dining experience! Here's what I can do:\n\n🍽️ **Recommend restaurants** based on your preferences\n🔍 **Search by cuisine** — ${cuisines.join(", ")}\n💰 **Filter by budget** — from $ to $$$$\n📅 **Guide booking** step by step\n\nTry asking: "Recommend a fine dining restaurant" or "Show me Italian options"`;
};

// @desc    AI Chat endpoint
// @route   POST /api/ai/chat
// @access  Public
const chat = async (req, res) => {
    try {
        const { message, history } = req.body;
        if (!message) return res.status(400).json({ message: "Message is required" });

        // Fetch restaurant data for context
        const restaurants = await Restaurant.find({ approvalStatus: "approved" }).lean();

        const ai = initAI();

        if (ai) {
            // Use Gemini AI
            const systemPrompt = `You are SmartDine AI, a premium restaurant reservation assistant. You help users find restaurants, make recommendations, and guide them through the booking process.

Available restaurants:
${restaurants.map(r => `- ${r.name}: ${r.cuisine} cuisine at ${r.location}. Rating: ${r.rating}/5, Price: ${r.priceRange}. ${r.description}. Hours: ${r.openTime}-${r.closeTime}`).join("\n")}

Booking process: Users select a restaurant → pick date, time, guests → choose an available table → pay ₹50 reservation fee (deducted from final bill) → instant confirmation with QR code.

Keep responses concise, friendly, and use markdown formatting. Use emojis sparingly. Always try to guide users toward making a reservation.`;

            const chatHistory = (history || []).map(h => ({
                role: h.role === "user" ? "user" : "model",
                parts: [{ text: h.content }],
            }));

            const chatSession = ai.startChat({
                history: [
                    { role: "user", parts: [{ text: "System instructions: " + systemPrompt }] },
                    { role: "model", parts: [{ text: "I understand. I'm SmartDine AI, ready to help users discover restaurants and make reservations." }] },
                    ...chatHistory,
                ],
            });

            const result = await chatSession.sendMessage(message);
            return res.json({ reply: result.response.text() });
        } else {
            // Fallback smart chat
            const reply = await fallbackChat(message, restaurants);
            return res.json({ reply });
        }
    } catch (error) {
        console.error("AI Chat Error:", error.message);
        // Fallback on error
        const restaurants = await Restaurant.find({ approvalStatus: "approved" }).lean();
        const reply = await fallbackChat(req.body.message || "", restaurants);
        res.json({ reply });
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
            // Use REAL Gemini AI for intelligent recommendations
            try {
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

                const result = await ai.generateContent(prompt);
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
            } catch (aiError) {
                console.error("AI Recommend parse error:", aiError.message);
                // Fall through to fallback below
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
            const result = await ai.generateContent(`Classify the sentiment of this restaurant review as exactly one word: "positive", "neutral", or "negative". Review: "${text}"`);
            const sentiment = result.response.text().trim().toLowerCase();
            const valid = ["positive", "neutral", "negative"].includes(sentiment) ? sentiment : "neutral";
            return res.json({ sentiment: valid });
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
