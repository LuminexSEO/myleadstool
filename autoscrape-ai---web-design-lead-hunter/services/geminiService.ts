import { GoogleGenAI, Type } from '@google/genai';
import { Lead, AuditResult, EmailConfig } from '../types';

// Helper to get API key safely
const getApiKey = (): string => {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("API Key is missing");
    return '';
  }
  return key;
};

/**
 * Step 1: Discovery
 */
export const discoverWebsites = async (niche: string, location: string): Promise<{ title: string; url: string }[]> => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey, vertexai: true });
  
  const prompt = `Find 10 local business websites for "${niche}" in "${location}" (Germany). 
  Prioritize businesses that look like they might have older websites (e.g. established family businesses, craftsmen, medical practices).
  Avoid large chains, franchises, or aggregator sites like Yelp/Jameda.
  Return a list of their names and URLs.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const results: { title: string; url: string }[] = [];

    chunks.forEach((chunk: any) => {
      if (chunk.web) {
        results.push({
          title: chunk.web.title || 'Unknown Business',
          url: chunk.web.uri || '',
        });
      }
    });

    const filtered = results.filter(r => 
      r.url && 
      !r.url.includes('facebook') && 
      !r.url.includes('instagram') && 
      !r.url.includes('yelp') && 
      !r.url.includes('gelbeseiten') &&
      !r.url.includes('linkedin') &&
      !r.url.includes('jameda') &&
      !r.url.includes('werkenntdenbesten')
    );

    const unique = Array.from(new Map(filtered.map(item => [item.url, item])).values());
    
    return unique.slice(0, 10); 
  } catch (error) {
    console.error("Discovery failed:", error);
    throw error;
  }
};

/**
 * Step 2: Analysis & Scoring
 */
export const analyzeWebsite = async (url: string, companyName: string, niche: string): Promise<Lead> => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey, vertexai: true });

  const prompt = `Act as a ruthless senior web design auditor. Analyze the likely state of the website for "${companyName}" (${url}) in the "${niche}" sector in Germany.
  
  Infer the website quality based on the industry standards, the URL structure (e.g. http vs https, old domain extensions), and typical patterns for this business type.
  
  Scoring Rules:
  - High Lead Score (75-100): Likely non-responsive, HTTP only, copyright < 2020, cluttered layout, Flash, or no clear CTA. Excellent candidate for redesign.
  - Medium Lead Score (40-74): Functional but dated design, generic template, slow loading inference.
  - Low Lead Score (0-39): Modern, custom design, good mobile UX.

  Be critical. We are looking for leads to sell web design services to.
  
  Return JSON.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          leadScore: { type: Type.NUMBER },
          designQuality: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
          responsiveness: { type: Type.STRING, enum: ['poor', 'average', 'good'] },
          outdatedTech: { type: Type.BOOLEAN },
          lastCopyrightYear: { type: Type.STRING },
          issues: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
          estimatedValue: { type: Type.NUMBER },
        },
      },
    },
  });

  const data = JSON.parse(response.text || '{}');

  const audit: AuditResult = {
    designQuality: data.designQuality || 'medium',
    responsiveness: data.responsiveness || 'average',
    outdatedTech: data.outdatedTech || false,
    lastCopyrightYear: data.lastCopyrightYear || '2022',
    issues: data.issues || ['Could not analyze specific issues'],
    suggestedImprovements: data.suggestedImprovements || ['Modern redesign'],
    estimatedValue: data.estimatedValue || 3500,
  };

  return {
    id: crypto.randomUUID(),
    url,
    companyName,
    industry: niche,
    leadScore: data.leadScore || 50,
    status: 'new',
    audit,
    discoveredAt: new Date().toISOString(),
  };
};

/**
 * Step 3: Generate Outreach Email (Enhanced)
 */
export const generateOutreachEmail = async (lead: Lead, config: EmailConfig): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) return "Error: API Key missing";

  const ai = new GoogleGenAI({ apiKey, vertexai: true });

  let frameworkInstruction = "";
  switch (config.framework) {
    case 'pas':
      frameworkInstruction = "Use the P-A-S Framework: Identify the Problem (bad site), Agitate it (losing customers/money), provide the Solution (your redesign).";
      break;
    case 'aida':
      frameworkInstruction = "Use the A-I-D-A Framework: Grab Attention, build Interest, create Desire, call to Action.";
      break;
    case 'direct':
      frameworkInstruction = "Be extremely direct and concise. Respect the owner's time. State the issue and the offer immediately.";
      break;
    default:
      frameworkInstruction = "Use a professional, value-first approach.";
  }

  let toneInstruction = "";
  switch (config.tone) {
    case 'consultative':
      toneInstruction = "Tone: Expert consultant, helpful, not pushy. Like a doctor diagnosing a problem.";
      break;
    case 'urgent':
      toneInstruction = "Tone: Urgent and serious. Highlight the immediate risks of their current site.";
      break;
    case 'friendly':
      toneInstruction = "Tone: Warm, friendly, and enthusiastic. Good for building a relationship.";
      break;
    default:
      toneInstruction = "Tone: Professional business German.";
  }

  const prompt = `Write a cold outreach email in German to "${lead.companyName}".
  I am a web design agency owner specializing in the ${lead.industry} sector.
  
  Context:
  - Their website: ${lead.url}
  - Issues: ${lead.audit.issues.join(', ')}
  - Improvements: ${lead.audit.suggestedImprovements.join(', ')}
  
  Instructions:
  - ${frameworkInstruction}
  - ${toneInstruction}
  - Subject line MUST be included and catchy.
  - End with a specific Call to Action (e.g. "Are you free next Tuesday at 10am?").
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  return response.text || "Could not generate email.";
};

/**
 * Step 4: Strategy Advisor Chat
 */
export const askStrategyAdvisor = async (userMessage: string, history: {role: string, parts: {text: string}[]}[]): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) return "Error: API Key missing";

  const ai = new GoogleGenAI({ apiKey, vertexai: true });

  const systemInstruction = `You are an expert Sales Coach for a Web Design Agency. 
  Your goal is to help the user (an agency owner) close deals, find leads, and scale to €100k/month.
  
  Your advice should be:
  - Actionable and specific (no fluff).
  - Focused on "High Ticket" sales psychology.
  - Ruthlessly practical about cold outreach.
  
  If asked about technical scraping, explain the limitations but offer strategic workarounds.
  Keep answers concise and motivating.`;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: { systemInstruction },
    history: history
  });

  const result = await chat.sendMessage({ message: userMessage });
  return result.text || "I couldn't think of an answer right now.";
};