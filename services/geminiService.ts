
import { GoogleGenAI, Type, Modality, LiveServerMessage } from "@google/genai";
import { Difficulty, Quest, QuestType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const questSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Название квеста" },
    description: { type: Type.STRING, description: "Описание задачи" },
    difficulty: { type: Type.STRING, enum: ['EASY', 'MEDIUM', 'HARD'] },
    type: { type: Type.STRING, enum: ['REFLECTION', 'CHALLENGE'] },
    category: { type: Type.STRING, description: "Категория" },
    interactionHint: { type: Type.STRING, description: "Инструкция к интерактиву" }
  },
  required: ["title", "description", "difficulty", "type", "category", "interactionHint"]
};

export const generateDailyQuests = async (userName: string): Promise<Quest[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Сгенерируй 3 разнообразных ежедневных квеста для повышения уверенности в себе для пользователя по имени ${userName}. 
    Сфокусируйся на социальном взаимодействии, выходе из зоны комфорта и маленьких победах. 
    
    ПРАВИЛА ТИПОВ И СЛОЖНОСТИ:
    1. Тип CHALLENGE (активное испытание) разрешен ТОЛЬКО для сложности EASY.
    2. Для сложностей MEDIUM и HARD используй ТОЛЬКО тип REFLECTION (письменная рефлексия).
    
    Ответ должен быть на РУССКОМ ЯЗЫКЕ.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: questSchema
      }
    }
  });

  const raw = JSON.parse(response.text || '[]');
  return raw.map((q: any) => ({
    ...q,
    id: Math.random().toString(36).substr(2, 9),
    xp: q.difficulty === 'HARD' ? 150 : q.difficulty === 'MEDIUM' ? 80 : 30,
    completed: false
  }));
};

export const generateReplacementQuest = async (userName: string, lastQuestTitle: string): Promise<Quest> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Пользователь ${userName} только что успешно выполнил квест: "${lastQuestTitle}". 
    Придумай ОДИН новый квест (тип REFLECTION или CHALLENGE), который будет логическим продолжением или новым интересным вызовом. 
    
    ПРАВИЛА ТИПОВ И СЛОЖНОСТИ:
    1. Тип CHALLENGE разрешен ТОЛЬКО для сложности EASY.
    2. Для сложностей MEDIUM и HARD используй ТОЛЬКО тип REFLECTION.
    
    Не повторяйся. Квест должен быть вдохновляющим. Ответ на РУССКОМ ЯЗЫКЕ.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: questSchema
    }
  });

  const q = JSON.parse(response.text || '{}');
  return {
    ...q,
    id: Math.random().toString(36).substr(2, 9),
    xp: q.difficulty === 'HARD' ? 150 : q.difficulty === 'MEDIUM' ? 80 : 30,
    completed: false
  };
};

export const generateAdviceBatch = async (): Promise<{id: string, text: string, category: string, icon: string}[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Сгенерируй 4 кратких, но мощных совета по достижению успеха и развитию уверенности в себе. 
    Советы должны быть практическими и вдохновляющими. Используй разные категории: "Социальные навыки", "Продуктивность", "Психология", "Лидерство".
    Ответ на РУССКОМ ЯЗЫКЕ.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "Текст совета (до 200 символов)" },
            category: { type: Type.STRING, description: "Название категории" },
            icon: { type: Type.STRING, description: "Один тематический эмодзи" }
          },
          required: ["text", "category", "icon"]
        }
      }
    }
  });

  const raw = JSON.parse(response.text || '[]');
  return raw.map((item: any) => ({
    ...item,
    id: Math.random().toString(36).substr(2, 9)
  }));
};

export const validateReflection = async (questTitle: string, reflection: string): Promise<{ feedback: string; approved: boolean }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Пользователь выполнил квест "${questTitle}" и написал следующую рефлексию: "${reflection}". 
    Твоя задача — проверить качество ответа.
    КРИТЕРИИ ОТКЛОНЕНИЯ (approved: false):
    1. Текст является случайным набором букв (например, "ываыва", "asdfgh").
    2. Текст слишком короткий (менее 15 символов) и не несет смысла.
    3. Текст является явным спамом или не относится к теме уверенности и выполненного квеста.
    
    КРИТЕРИИ ОДОБРЕНИЯ (approved: true):
    1. Текст содержит осмысленные слова и описывает опыт или мысли.
    
    Дай мотивирующий отзыв, если одобрено, или вежливо объясни, почему нужно написать более искренне, если отклонено.
    Ответ на РУССКОМ ЯЗЫКЕ.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          feedback: { type: Type.STRING },
          approved: { type: Type.BOOLEAN }
        },
        required: ["feedback", "approved"]
      }
    }
  });
  return JSON.parse(response.text || '{"feedback": "Пожалуйста, напиши более развернутый ответ.", "approved": false}');
};

export const analyzeFailure = async (description: string): Promise<{ lesson: string; xp: number }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Проанализируй этот провал/ошибку: "${description}". 
    Дай стоический урок в духе Growth Mindset в 2 коротких предложениях. 
    Ответ на РУССКОМ ЯЗЫКЕ.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          lesson: { type: Type.STRING },
          xpBonus: { type: Type.NUMBER }
        },
        required: ["lesson", "xpBonus"]
      }
    }
  });

  const data = JSON.parse(response.text || '{"lesson": "Ошибка — это путь", "xpBonus": 10}');
  return {
    lesson: data.lesson,
    xp: Math.min(data.xpBonus + 50, 200)
  };
};

export const createMentorChat = (failureDescription: string) => {
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `Ты — мудрый и поддерживающий Наставник по уверенности. Ты помогаешь переосмыслить ошибки на РУССКОМ ЯЗЫКЕ.`,
    },
  });
};

export const getAntiCringeHelp = async (context: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Пользователю стыдно из-за: "${context}". Дай короткий рефрейминг на РУССКОМ ЯЗЫКЕ.`,
  });
  return response.text || "Все в порядке. Дыши.";
};

export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

export async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

export const connectLiveSOS = (callbacks: any) => {
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
      systemInstruction: 'Ты — личный коуч по уверенности. Отвечай на РУССКОМ ЯЗЫКЕ.',
    },
  });
};
