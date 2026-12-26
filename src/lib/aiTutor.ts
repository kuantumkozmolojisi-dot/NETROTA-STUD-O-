import { supabase } from './supabase';

export type AiMode = 'explain' | 'image-solve' | 'lesson' | 'plan' | 'generate';

export interface AiTutorPayload {
  [key: string]: unknown;
}

export interface AiTutorResponse {
  answer?: string;
  steps?: string[];
  concept?: string;
  commonTrap?: string;
  studyTip?: string;
  recognizedText?: string;
  confidence?: 'high' | 'medium' | 'low';
  verification?: {
    status: 'consistent' | 'needs_revision' | 'uncertain' | 'second_pass_reviewed';
    issues?: string[];
    note?: string;
  };
  title?: string;
  summary?: string;
  sections?: { heading: string; content: string; bullets?: string[] }[];
  examples?: { prompt: string; solution: string }[];
  selfCheck?: { question: string; answer: string }[];
  tasks?: {
    day: string;
    subject: string;
    title: string;
    durationMinutes: number;
    targetQuestions: number;
    timeSlot: string;
    objective: string;
  }[];
  questions?: {
    topicLabel?: string;
    difficulty: 'Kolay' | 'Orta' | 'Zor';
    stem: string;
    passage?: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    explanationSteps: string[];
    learningOutcomes: string[];
    assessmentSkills?: string[];
  }[];
  validation?: { passed: boolean; issues: string[] };
  questionAudit?: { index: number; status: 'consistent' | 'needs_revision' | 'uncertain'; issues: string[] }[];
}

export async function invokeNetRotaAI(mode: AiMode, payload: AiTutorPayload): Promise<AiTutorResponse> {
  if (!supabase) {
    throw new Error('Yapay zekâ servisi için Supabase bağlantısı yapılandırılmamış.');
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw new Error('Oturum doğrulanamadı. Tekrar giriş yapın.');
  if (!sessionData.session?.user) {
    throw new Error('Yapay zekâ özelliklerini kullanmak için NetRota hesabınızla giriş yapın.');
  }

  const { data, error } = await supabase.functions.invoke('netrota-ai', {
    body: { mode, ...payload },
  });

  if (error) {
    const context = (error as unknown as { context?: unknown }).context;
    let serverError = '';
    if (context instanceof Response) {
      const body = await context.clone().json().catch(() => null) as { error?: string; message?: string } | null;
      serverError = body?.error || '';
    }
    const messages: Record<string, string> = {
      gemini_not_configured: 'Sunucu tarafında Gemini API anahtarı henüz tanımlanmamış. Supabase Edge Function Secrets bölümünden eklenmelidir.',
      rate_limited: 'Çok sık istek gönderildi. Bir dakika sonra yeniden deneyin.',
      image_too_large: 'Görsel çok büyük. En fazla 5 MB olan bir fotoğraf seçin.',
      invalid_image: 'Yalnızca JPG, PNG veya WEBP biçimindeki görseller kullanılabilir.',
      provider_unavailable: 'Yapay zekâ sağlayıcısına şu anda ulaşılamıyor. Biraz sonra yeniden deneyin.',
      unauthorized: 'Oturum doğrulanamadı. Tekrar giriş yapın.',
    };
    throw new Error(messages[serverError] || error.message || 'Yapay zekâ servisine ulaşılamadı.');
  }
  if (!data || typeof data !== 'object') {
    throw new Error('Yapay zekâ servisi geçerli bir yanıt döndürmedi.');
  }
  if (typeof data.error === 'string') {
    const messages: Record<string, string> = {
      gemini_not_configured: 'Sunucu tarafında Gemini API anahtarı henüz tanımlanmamış. Kurulum notlarını yöneticinin tamamlaması gerekiyor.',
      rate_limited: 'Çok sık istek gönderildi. Bir dakika sonra yeniden deneyin.',
      image_too_large: 'Görsel çok büyük. En fazla 5 MB olan bir fotoğraf seçin.',
      invalid_image: 'Yalnızca JPG, PNG veya WEBP biçimindeki görseller kullanılabilir.',
      provider_unavailable: 'Yapay zekâ sağlayıcısına şu anda ulaşılamıyor. Biraz sonra yeniden deneyin.',
      unauthorized: 'Oturum doğrulanamadı. Tekrar giriş yapın.',
    };
    throw new Error(messages[data.error] || data.message || 'Yapay zekâ isteği tamamlanamadı.');
  }
  return data as AiTutorResponse;
}

export function fileToBase64(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return Promise.reject(new Error('Fotoğraf JPG, PNG veya WEBP biçiminde olmalıdır.'));
  }
  if (file.size > 5 * 1024 * 1024) {
    return Promise.reject(new Error('Fotoğraf boyutu 5 MB sınırını aşıyor.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Fotoğraf okunamadı.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      const separator = result.indexOf(',');
      if (separator < 0) {
        reject(new Error('Fotoğraf verisi çözümlenemedi.'));
        return;
      }
      resolve(result.slice(separator + 1));
    };
    reader.readAsDataURL(file);
  });
}
