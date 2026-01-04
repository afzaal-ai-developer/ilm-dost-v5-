import { GoogleGenerativeAI } from "@google/generative-ai"

// Initialize Google Generative AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is not set")
      return new Response(JSON.stringify({ error: "API key not configured" }), { status: 500, headers: { 'Content-Type': 'application/json' } })
    }

    const { message, topicTitle, topicContent } = await req.json()

    // Construct the system instruction and context
    // let systemInstruction = `Explain this topic in easy way, in that way the 9th or 10th grade student understand, explain the topic with real life examples, do not go out of the given topic and topic explanation.`
    // Construct the system instruction and context
    let systemInstruction = `Explain this topic in easy way, in that way the 9th or 10th grade student understand, explain the topic with real life examples, do not go out of the given topic and topic explanation.
    
    IMPORTANT FORMATTING RULES:
    - DO NOT use any Markdown formatting like bold (**), italics (*), or headings (#, ##, etc.).
    - Use plain text only.
    - Use simple dashes (-) for bullet points.
    - Keep the language simple and friendly.`

    if (topicTitle && topicContent) {
      systemInstruction += `\n\nTopic to explain: ${topicTitle}\nTopic Explanation (Context): ${topicContent}`
    }

    const prompt = `${systemInstruction}\n\nStudent Question: ${message}`

    // Construct URL using gemini-1.5-flash (standard for v1beta)
    const model = "gemini-2.5-flash"; 
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?key=${apiKey}`;

    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini API Error (${response.status} ${response.statusText}):`, errorText);
      
      let errorMessage = `Gemini API Error: ${response.status} ${response.statusText}`;
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.error?.message) {
          errorMessage = errorJson.error.message;
        }
      } catch (e) {
        // use raw text if json parse fails
        errorMessage += ` - ${errorText}`;
      }
      
      // Add helpful hint for 404s
      if (response.status === 404) {
        errorMessage += " (Hint: Check if 'Generative Language API' is enabled in your Google Cloud Console or if the model name is correct for your region.)";
      }
      
      throw new Error(errorMessage);
    }

    // Process the stream
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) return;

        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            
            // Gemini stream returns an array of JSON objects. We need to split and parse.
            // Note: The direct REST stream is slightly different from SSE. 
            // It often comes as a valid JSON array string that grows, or chunks of objects.
            // A more robust way for REST streaming is to look for "text": "..."
            
            let startIdx;
            while ((startIdx = buffer.indexOf('"text": "')) !== -1) {
              const contentStart = startIdx + 9;
              const endIdx = buffer.indexOf('"', contentStart);
              if (endIdx === -1) break; // Wait for more data

              const text = buffer.substring(contentStart, endIdx);
              // Handle escaped characters (very basic)
              const cleanText = text.replace(/\\n/g, '\n').replace(/\\"/g, '"');
              
              controller.enqueue(encoder.encode(cleanText));
              buffer = buffer.substring(endIdx + 1);
            }
          }
        } catch (err) {
          console.error("Streaming error:", err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error: any) {
    console.error("Chat API Error:", error)
    return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), { status: 500, headers: { 'Content-Type': 'application/json' } })
  }
}
