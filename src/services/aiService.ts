
import { GoogleGenAI, Type } from "@google/genai";
import { Task, Context, EnergyLevel } from "../types";

export const aiService = {
  async prioritizeTasks(tasks: Task[]): Promise<{ id: string; score: number; reasoning: string }[]> {
    const apiKey = process.env.GEMINI_API_KEY || '';
    if (!apiKey) {
      console.warn("Gemini API key is missing. AI prioritization will not work.");
      return [];
    }

    const genAI = new GoogleGenAI({ apiKey });
    const model = "gemini-3-flash-preview";
    
    const taskContext = tasks.map(t => ({
      id: t.id,
      title: t.title,
      due_date: t.due_date,
      estimated_minutes: t.estimated_minutes,
      category: t.category,
      priority: t.priority,
      energy_level: t.energy_level,
      context: t.context
    }));

    const prompt = `You are a high-performance productivity coach for 1Flow. 
    Your goal is to transform this task list into an EXECUTION SYSTEM.
    
    PRIORITIZATION RULES (Strict Order):
    1. Due Date: Closest deadlines are most urgent.
    2. Priority Level: Urgent > High > Medium > Low.
    3. Category Weighting: Uni is ALWAYS most important, then Work, then Others.
    4. Duration: Shorter tasks get a slight boost for "quick wins" if priorities are equal.
    
    Return a JSON array of objects, each containing the 'id' of the task, a 'score' (0.0 to 1.0, where 1.0 is highest priority), and a short 'reasoning' (max 15 words) for this priority.
    
    Tasks: ${JSON.stringify(taskContext)}`;

    try {
      const response = await genAI.models.generateContent({
        model,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                score: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              },
              required: ["id", "score", "reasoning"]
            }
          }
        }
      });

      const text = response.text;
      if (!text) return [];
      return JSON.parse(text);
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      return [];
    }
  },

  async getCoachRecommendation(tasks: Task[], context: Context, energy: EnergyLevel, timeAvailable: number): Promise<{ taskId: string; message: string; alternativeTaskId?: string }> {
    const apiKey = process.env.GEMINI_API_KEY || '';
    if (!apiKey) return { taskId: '', message: 'AI Coach is offline.' };

    const genAI = new GoogleGenAI({ apiKey });
    const model = "gemini-3-flash-preview";
    const activeTasks = tasks.filter(t => !t.is_completed);
    
    const prompt = `You are a high-performance productivity coach. 
    User Context:
    - Location/Context: ${context}
    - Energy Level: ${energy}
    - Time Available: ${timeAvailable} minutes
    
    Tasks: ${JSON.stringify(activeTasks.map(t => ({ id: t.id, title: t.title, duration: t.estimated_minutes, energy: t.energy_level, context: t.context, priority: t.priority })))}
    
    Based on the user's current energy, context, and time, recommend the BEST task to do RIGHT NOW.
    Also provide one "easier" alternative task if they are feeling overwhelmed.
    
    Return JSON: { "taskId": "...", "message": "...", "alternativeTaskId": "..." }
    The message should be encouraging and direct (e.g., "You have 30 mins and high energy - crush this Uni assignment now!").`;

    try {
      const response = await genAI.models.generateContent({
        model,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              taskId: { type: Type.STRING },
              message: { type: Type.STRING },
              alternativeTaskId: { type: Type.STRING }
            },
            required: ["taskId", "message"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      return JSON.parse(text);
    } catch (error) {
      console.error("Coach error:", error);
      return { taskId: activeTasks[0]?.id || '', message: "Let's just start with your top priority task!" };
    }
  },

  async buildDayPlan(tasks: Task[]): Promise<{ deepWorkId: string; quickWinId: string; lifeTaskId: string; reasoning: string }> {
    const apiKey = process.env.GEMINI_API_KEY || '';
    if (!apiKey) return { deepWorkId: '', quickWinId: '', lifeTaskId: '', reasoning: 'AI Coach is offline.' };

    const genAI = new GoogleGenAI({ apiKey });
    const model = "gemini-3-flash-preview";
    const activeTasks = tasks.filter(t => !t.is_completed);
    
    const prompt = `You are a high-performance productivity coach for 1Flow. 
    Your goal is to build an OPTIMAL DAY PLAN for the user.
    
    Tasks: ${JSON.stringify(activeTasks.map(t => ({ id: t.id, title: t.title, duration: t.estimated_minutes, energy: t.energy_level, context: t.context, priority: t.priority, category: t.category })))}
    
    Select 3 tasks for the day:
    1. Deep Work: A high-impact, high-energy task (usually Uni or Work, >45 mins).
    2. Quick Win: A low-energy, short task (<15 mins) to build momentum.
    3. Life/Other: A task from a non-Uni/Work category to maintain balance.
    
    Return JSON: { "deepWorkId": "...", "quickWinId": "...", "lifeTaskId": "...", "reasoning": "..." }
    The reasoning should briefly explain why this flow is optimal (max 20 words).`;

    try {
      const response = await genAI.models.generateContent({
        model,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              deepWorkId: { type: Type.STRING },
              quickWinId: { type: Type.STRING },
              lifeTaskId: { type: Type.STRING },
              reasoning: { type: Type.STRING }
            },
            required: ["deepWorkId", "quickWinId", "lifeTaskId", "reasoning"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      return JSON.parse(text);
    } catch (error) {
      console.error("Day builder error:", error);
      // Fallback logic
      const deepWork = activeTasks.find(t => t.category === 'Uni' || (t.estimated_minutes || 0) >= 45) || activeTasks[0];
      const quickWin = activeTasks.find(t => (t.estimated_minutes || 0) <= 15 && t.id !== deepWork?.id) || activeTasks[1];
      const lifeTask = activeTasks.find(t => t.category !== 'Uni' && t.category !== 'Work' && t.id !== deepWork?.id && t.id !== quickWin?.id) || activeTasks[2];
      
      return { 
        deepWorkId: deepWork?.id || '', 
        quickWinId: quickWin?.id || '', 
        lifeTaskId: lifeTask?.id || '', 
        reasoning: "Let's focus on your top priorities to build momentum." 
      };
    }
  }
};
