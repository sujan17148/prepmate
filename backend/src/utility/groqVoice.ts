import Groq from 'groq-sdk';
import { config } from '../config/config.js';

const groq = new Groq({ apiKey: config.groqApiKey });

export const getBuffer = async (text: string): Promise<Buffer> => {
  try {
    const wav = await groq.audio.speech.create({
      model: 'canopylabs/orpheus-v1-english',
      voice: 'autumn',
      response_format: 'wav',
      input: text,
    });

    return Buffer.from(await wav.arrayBuffer());
  } catch (error) {
    console.error('TTS error:', error);
    throw new Error('Failed to generate audio');
  }
};

export const getText = async (file: File): Promise<string> => {
  try {
    const transcription = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3',
      temperature: 0,
      response_format: 'verbose_json',
    });

    return transcription.text;
  } catch (error) {
    console.error('STT error:', error);
    throw new Error('Failed to transcribe audio');
  }
};
