import type { ExamTrack, Question, SubjectId } from '../types';
import { isQuestionPublishable } from './question-integrity';

export interface ExamBlueprintSection {
  id: string;
  title: string;
  subject: SubjectId;
  questionCount: number;
  topicIds?: string[];
}

export interface ExamBlueprint {
  id: string;
  title: string;
  description: string;
  track: ExamTrack;
  questionCount: number;
  durationMinutes: number;
  code: string;
  sections: ExamBlueprintSection[];
  note?: string;
}

export interface BlueprintSectionStatus {
  section: ExamBlueprintSection;
  available: number;
  missing: number;
}

export const EXAM_BLUEPRINTS: ExamBlueprint[] = [
  {
    id: 'tyt-full',
    title: 'TYT Tam Deneme',
    description: 'Türkçe, Sosyal Bilimler, Temel Matematik ve Fen Bilimleri',
    track: 'YKS-TYT',
    questionCount: 120,
    durationMinutes: 165,
    code: 'NR-TYT-FULL',
    sections: [
      { id: 'tyt-turkce', title: 'Türkçe', subject: 'turkce', questionCount: 40 },
      { id: 'tyt-tarih', title: 'Tarih', subject: 'tarih', questionCount: 5 },
      { id: 'tyt-cografya', title: 'Coğrafya', subject: 'cografya', questionCount: 5 },
      { id: 'tyt-felsefe', title: 'Felsefe', subject: 'felsefe', questionCount: 5 },
      { id: 'tyt-din', title: 'Din Kültürü', subject: 'din', questionCount: 5 },
      { id: 'tyt-matematik', title: 'Temel Matematik', subject: 'matematik', questionCount: 40 },
      { id: 'tyt-fizik', title: 'Fizik', subject: 'fizik', questionCount: 7 },
      { id: 'tyt-kimya', title: 'Kimya', subject: 'kimya', questionCount: 7 },
      { id: 'tyt-biyoloji', title: 'Biyoloji', subject: 'biyoloji', questionCount: 6 },
    ],
  },
  {
    id: 'ayt-full',
    title: 'AYT Tam Deneme',
    description: 'Edebiyat-Sosyal 1, Sosyal Bilimler 2, Matematik ve Fen Bilimleri',
    track: 'YKS-AYT',
    questionCount: 160,
    durationMinutes: 180,
    code: 'NR-AYT-FULL',
    sections: [
      { id: 'ayt-edebiyat', title: 'Türk Dili ve Edebiyatı', subject: 'edebiyat', questionCount: 24 },
      { id: 'ayt-tarih1', title: 'Tarih-1', subject: 'tarih', topicIds: ['ayt-tar1-1'], questionCount: 10 },
      { id: 'ayt-cografya1', title: 'Coğrafya-1', subject: 'cografya', topicIds: ['ayt-cog1-1'], questionCount: 6 },
      { id: 'ayt-tarih2', title: 'Tarih-2', subject: 'tarih', topicIds: ['ayt-tar2-1'], questionCount: 11 },
      { id: 'ayt-cografya2', title: 'Coğrafya-2', subject: 'cografya', topicIds: ['ayt-cog2-1'], questionCount: 11 },
      { id: 'ayt-felsefe', title: 'Felsefe Grubu', subject: 'felsefeGrubu', questionCount: 12 },
      { id: 'ayt-din', title: 'Din Kültürü', subject: 'din', questionCount: 6 },
      { id: 'ayt-matematik', title: 'Matematik', subject: 'matematik', questionCount: 40 },
      { id: 'ayt-fizik', title: 'Fizik', subject: 'fizik', questionCount: 14 },
      { id: 'ayt-kimya', title: 'Kimya', subject: 'kimya', questionCount: 13 },
      { id: 'ayt-biyoloji', title: 'Biyoloji', subject: 'biyoloji', questionCount: 13 },
    ],
  },
  {
    id: 'lgs-verbal',
    title: 'LGS Sözel Oturum',
    description: 'Türkçe, T.C. İnkılap Tarihi, Din Kültürü ve Yabancı Dil',
    track: 'LGS',
    questionCount: 50,
    durationMinutes: 75,
    code: 'NR-LGS-SOZEL',
    sections: [
      { id: 'lgs-turkce', title: 'Türkçe', subject: 'turkce', questionCount: 20 },
      { id: 'lgs-inkilap', title: 'T.C. İnkılap Tarihi', subject: 'inkilap', questionCount: 10 },
      { id: 'lgs-din', title: 'Din Kültürü', subject: 'din', questionCount: 10 },
      { id: 'lgs-ingilizce', title: 'Yabancı Dil', subject: 'ingilizce', questionCount: 10 },
    ],
  },
  {
    id: 'lgs-numerical',
    title: 'LGS Sayısal Oturum',
    description: 'Matematik ve Fen Bilimleri',
    track: 'LGS',
    questionCount: 40,
    durationMinutes: 80,
    code: 'NR-LGS-SAYISAL',
    sections: [
      { id: 'lgs-matematik', title: 'Matematik', subject: 'matematik', questionCount: 20 },
      { id: 'lgs-fen', title: 'Fen Bilimleri', subject: 'fen', questionCount: 20 },
    ],
  },
  {
    id: 'kpss-gy-gk',
    title: 'KPSS Genel Yetenek – Genel Kültür',
    description: '120 soruluk, süreli Genel Yetenek ve Genel Kültür simülasyonu',
    track: 'KPSS',
    questionCount: 120,
    durationMinutes: 130,
    code: 'NR-KPSS-GY-GK',
    note: 'Toplam 60 Genel Yetenek + 60 Genel Kültür ve 130 dakika temel alınmıştır. Alt ders dağılımı çalışma şablonudur; ÖSYM oturumundaki kapsam ve ağırlıklar değişebilir.',
    sections: [
      { id: 'kpss-turkce', title: 'Türkçe', subject: 'turkce', questionCount: 30 },
      { id: 'kpss-matematik', title: 'Matematik', subject: 'matematik', questionCount: 30 },
      { id: 'kpss-tarih', title: 'Tarih', subject: 'tarih', questionCount: 27 },
      { id: 'kpss-cografya', title: 'Coğrafya', subject: 'cografya', questionCount: 18 },
      { id: 'kpss-vatandaslik', title: 'Vatandaşlık', subject: 'vatandaslik', questionCount: 9 },
      { id: 'kpss-guncel', title: 'Güncel Bilgiler', subject: 'guncelBilgiler', questionCount: 6 },
    ],
  },
];

export function getSectionQuestions(
  questions: Question[],
  track: ExamTrack,
  section: ExamBlueprintSection,
): Question[] {
  const matches = questions.filter((question) =>
    question.track === track &&
    isQuestionPublishable(question) &&
    !question.isCustom &&
    question.subject === section.subject &&
    (!section.topicIds?.length || (question.topicId !== undefined && section.topicIds.includes(question.topicId)))
  );
  const seen = new Set<string>();
  return matches.filter((question) => {
    if (seen.has(question.id)) return false;
    seen.add(question.id);
    return true;
  });
}

export function getBlueprintStatus(
  questions: Question[],
  blueprint: ExamBlueprint,
): BlueprintSectionStatus[] {
  return blueprint.sections.map((section) => {
    const available = getSectionQuestions(questions, blueprint.track, section).length;
    return { section, available, missing: Math.max(0, section.questionCount - available) };
  });
}
