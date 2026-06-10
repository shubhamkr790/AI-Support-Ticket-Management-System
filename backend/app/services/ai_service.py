import json
import google.generativeai as genai
from app.config import settings

# Configure Gemini with API key
genai.configure(api_key=settings.GEMINI_API_KEY)

def analyze_ticket(description: str) -> dict:
    """
    Send ticket description to Gemini AI and get analysis.
    
    Flow:
        1. Send structured prompt to Gemini
        2. Parse JSON response
        3. Return summary, category, and priority
    
    Returns:
        {
            "summary": "Brief summary of the issue",
            "category": "e.g., Technical, Billing, Account, General",
            "priority": "low | medium | high | critical"
        }
    """
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")

        prompt = f"""Analyze this support ticket and return a JSON response with exactly these fields:
- "summary": A brief 1-2 sentence summary of the issue
- "category": One of [Technical, Billing, Account, General, Bug Report, Feature Request]
- "priority": One of [low, medium, high, critical]

Support ticket description:
\"\"\"{description}\"\"\"

Respond ONLY with valid JSON, no markdown formatting, no code blocks."""

        response = model.generate_content(prompt)
        result = json.loads(response.text.strip())

        # Validate the response has required fields
        return {
            "summary": result.get("summary", "AI summary unavailable"),
            "category": result.get("category", "General"),
            "priority": result.get("priority", "medium"),
        }

    except Exception as e:

        print(f"AI analysis failed: {e}")
        return {
            "summary": "AI summary unavailable",
            "category": "General",
            "priority": "medium",
        }
