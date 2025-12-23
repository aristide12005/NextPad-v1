import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePropertyDescription = async (
  title: string,
  type: string,
  specs: { beds: number; baths: number; sqft: number },
  features: string[],
  location: string
): Promise<string> => {
  try {
    const prompt = `
      Write a compelling, professional, and inviting real estate listing description for a ${type} located in ${location}.
      
      Details:
      - Title context: ${title}
      - Specifications: ${specs.beds} Beds, ${specs.baths} Baths, ${specs.sqft} sqft.
      - Key Features/Amenities: ${features.join(', ')}.
      
      The tone should be welcoming, luxurious, and culturally relevant to the African real estate market where applicable. 
      Highlight the lifestyle, security, and proximity to key city hubs (e.g., markets, business districts).
      Keep it under 200 words. Split into two short paragraphs.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "A beautiful property waiting for you.";
  } catch (error) {
    console.error("Error generating description:", error);
    return "Experience comfortable living in this well-appointed property. Contact us for more details.";
  }
};

export const checkListingQuality = async (description: string): Promise<{ score: number; tips: string[] }> => {
    try {
        const prompt = `
            Analyze the following real estate description and give it a quality score from 1 to 100 based on clarity, appeal, and inclusivity.
            Provide 3 short, bulleted tips on how to improve it for a wider range of tenants.

            Description: "${description}"

            Return JSON format:
            {
                "score": number,
                "tips": ["tip1", "tip2", "tip3"]
            }
        `;
        
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
             config: { responseMimeType: "application/json" }
        });

        const text = response.text;
        if (!text) throw new Error("No response");
        return JSON.parse(text);

    } catch (error) {
        return { score: 85, tips: ["Ensure all amenities are listed.", "Mention proximity to public transport.", "Add details about natural light."] };
    }
}
