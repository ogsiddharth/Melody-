import { GoogleGenAI, Type } from "@google/genai";
import { Song } from '../types';

const apiKey = process.env.API_KEY || '';

// Mock data in case of API failure or empty key (fallback)
const FALLBACK_SONGS: Song[] = [
  { id: '1', title: 'Midnight City', artist: 'M83', album: 'Hurry Up, We\'re Dreaming', coverUrl: 'https://picsum.photos/seed/m83/300/300', duration: 243, genre: 'Electronic' },
  { id: '2', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', coverUrl: 'https://picsum.photos/seed/weeknd/300/300', duration: 200, genre: 'Pop' },
  { id: '3', title: 'Levitating', artist: 'Dua Lipa', album: 'Future Nostalgia', coverUrl: 'https://picsum.photos/seed/dua/300/300', duration: 203, genre: 'Pop' },
];

export const getRecommendations = async (): Promise<Song[]> => {
  if (!apiKey) return FALLBACK_SONGS;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Generate a list of 6 trending diverse songs (Hindi, English, Spanish etc) for a music app home screen.',
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              artist: { type: Type.STRING },
              album: { type: Type.STRING },
              genre: { type: Type.STRING },
              durationInSeconds: { type: Type.INTEGER },
            },
            required: ['title', 'artist', 'album', 'genre', 'durationInSeconds'],
          },
        },
      },
    });

    const data = JSON.parse(response.text || '[]');
    
    return data.map((item: any, index: number) => ({
      id: `rec-${index}-${Date.now()}`,
      title: item.title,
      artist: item.artist,
      album: item.album,
      genre: item.genre,
      duration: item.durationInSeconds || 180,
      coverUrl: `https://picsum.photos/seed/${encodeURIComponent(item.title + item.artist)}/400/400`,
      isLocal: false,
    }));
  } catch (error) {
    console.error("Gemini Recommendation Error:", error);
    return FALLBACK_SONGS;
  }
};

export const searchMusic = async (query: string): Promise<Song[]> => {
  if (!apiKey || !query) return [];

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Search for songs matching: "${query}". Return 5 relevant results including Hindi/Regional if applicable.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              artist: { type: Type.STRING },
              album: { type: Type.STRING },
              genre: { type: Type.STRING },
              durationInSeconds: { type: Type.INTEGER },
            },
            required: ['title', 'artist', 'album', 'genre', 'durationInSeconds'],
          },
        },
      },
    });

    const data = JSON.parse(response.text || '[]');

    return data.map((item: any, index: number) => ({
      id: `search-${index}-${Date.now()}`,
      title: item.title,
      artist: item.artist,
      album: item.album,
      genre: item.genre,
      duration: item.durationInSeconds || 200,
      coverUrl: `https://picsum.photos/seed/${encodeURIComponent(item.title)}/400/400`,
      isLocal: false,
    }));
  } catch (error) {
    console.error("Gemini Search Error:", error);
    return [];
  }
};