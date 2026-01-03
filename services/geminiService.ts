
import { GoogleGenAI, Type } from "@google/genai";
import { UserInfo, QuizScores, MetaphysicsData, TalentReport } from "../types";

export const generateTalentReport = async (
  userInfo: UserInfo,
  quizScores: QuizScores,
  metaData: MetaphysicsData,
  language: 'zh' | 'en',
  userQuestion: string
): Promise<TalentReport> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze the talent profile for ${userInfo.name} (${userInfo.gender}, born ${userInfo.birthDate} at ${userInfo.birthTime}).
    LANGUAGE: ${language === 'zh' ? 'Chinese' : 'English'}.
    
    Inputs:
    1. Metaphysical Data: Xiao Liu Ren: ${metaData.xiaoLiuRen}, Bagua: ${metaData.bagua}, Zi Wei Context: ${metaData.ziWeiInsight}, Element: ${metaData.element}
    2. Modern Science Scores (0-5): Analytical: ${quizScores.analytical}, Creative: ${quizScores.creative}, Emotional: ${quizScores.emotional}, Leadership: ${quizScores.leadership}, Practical: ${quizScores.practical}
    3. User's specific I Ching Question: "${userQuestion}"
       
    Specific requirements:
    - Identify the one thing they are most naturally gifted at and what they would truly LOVE doing (passionDiscovery).
    - Provide a "7-Day Transformation Action Plan" for life changes.
    - Provide "Feng Shui Adjustments" (fengShuiAdvice) to enhance their environment. 
      * For each area, specify:
        - The primary Feng Shui Element (element).
        - A list of Auspicious Colors (colors).
        - Specific Suggested Objects (suggestedObjects) for placement to activate positive energy based on their metaphysical profile.
    - Provide an EXPANDED Zi Wei Dou Shu (Purple Star Astrology) analysis. 
      * Detail the Destiny Palace (命宫) characteristics.
      * For EACH Major Star (主星) found in the destiny or relevant palaces:
        - Provide the name.
        - Describe its Essence (星曜特质).
        - Detail Positive Traits/Blessings (正面影响).
        - Detail Challenging Aspects/Cautions (潜在挑战/负面可能).
      * Explain how the overall chart affects their Career (事业) and Personal Life (个人生活).
    - Perform an I Ching (Zhou Yi) reading specifically answering the user's question above. 
      * Provide hexagram name, 6 lines, and line-by-line commentary.
    
    Return in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          passionDiscovery: { type: Type.STRING },
          careerPath: { type: Type.STRING },
          metaphysicalDetail: {
            type: Type.OBJECT,
            properties: {
              ziWei: {
                type: Type.OBJECT,
                properties: {
                  destinyPalace: { type: Type.STRING },
                  majorStarDetails: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        essence: { type: Type.STRING },
                        positiveTraits: { type: Type.STRING },
                        challengingAspects: { type: Type.STRING }
                      },
                      required: ['name', 'essence', 'positiveTraits', 'challengingAspects']
                    }
                  },
                  careerImpact: { type: Type.STRING },
                  personalLifeImpact: { type: Type.STRING }
                },
                required: ['destinyPalace', 'majorStarDetails', 'careerImpact', 'personalLifeImpact']
              },
              xiaoLiuRen: { type: Type.STRING },
              zhouYi: { type: Type.STRING }
            },
            required: ['ziWei', 'xiaoLiuRen', 'zhouYi']
          },
          modernAnalysis: { type: Type.STRING },
          scores: {
             type: Type.OBJECT,
             properties: {
               analytical: { type: Type.NUMBER },
               creative: { type: Type.NUMBER },
               emotional: { type: Type.NUMBER },
               leadership: { type: Type.NUMBER },
               practical: { type: Type.NUMBER }
             },
             required: ['analytical', 'creative', 'emotional', 'leadership', 'practical']
          },
          actionPlan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                task: { type: Type.STRING },
                purpose: { type: Type.STRING }
              },
              required: ['day', 'task', 'purpose']
            }
          },
          fengShuiAdvice: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                area: { type: Type.STRING },
                recommendation: { type: Type.STRING },
                benefit: { type: Type.STRING },
                element: { type: Type.STRING },
                colors: { type: Type.ARRAY, items: { type: Type.STRING } },
                suggestedObjects: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['area', 'recommendation', 'benefit', 'element', 'colors', 'suggestedObjects']
            }
          },
          iChing: {
            type: Type.OBJECT,
            properties: {
              hexagramName: { type: Type.STRING },
              lines: { type: Type.ARRAY, items: { type: Type.STRING } },
              lineCommentary: { type: Type.ARRAY, items: { type: Type.STRING } },
              judgment: { type: Type.STRING },
              talentAdvice: { type: Type.STRING }
            },
            required: ['hexagramName', 'lines', 'lineCommentary', 'judgment', 'talentAdvice']
          }
        },
        required: ['summary', 'strengths', 'weaknesses', 'passionDiscovery', 'careerPath', 'metaphysicalDetail', 'modernAnalysis', 'scores', 'actionPlan', 'fengShuiAdvice', 'iChing']
      }
    }
  });

  return JSON.parse(response.text);
};
