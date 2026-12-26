import type { Difficulty } from '../types';

export interface GeneratedQuestionDraft {
  topicLabel?: string;
  difficulty: Difficulty;
  stem: string;
  passage?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  explanationSteps: string[];
  learningOutcomes: string[];
  assessmentSkills?: string[];
}

export function validateGeneratedQuestionDrafts(value: unknown): {
  questions: GeneratedQuestionDraft[];
  issues: string[];
} {
  const issues: string[] = [];
  if (!Array.isArray(value) || value.length < 1 || value.length > 5) {
    return { questions: [], issues: ['1 ile 5 arasında soru üretilmelidir.'] };
  }

  const questions: GeneratedQuestionDraft[] = [];
  const seenStems = new Set<string>();

  value.forEach((raw, index) => {
    const label = 'Soru ' + (index + 1);
    if (!raw || typeof raw !== 'object') {
      issues.push(label + ': soru nesnesi geçersiz.');
      return;
    }
    const item = raw as Record<string, unknown>;
    const stem = typeof item.stem === 'string' ? item.stem.trim() : '';
    const options = Array.isArray(item.options) ? item.options.filter((option): option is string => typeof option === 'string').map((option) => option.trim()) : [];
    const correctIndex = Number(item.correctIndex);
    const explanation = typeof item.explanation === 'string' ? item.explanation.trim() : '';
    const explanationSteps = Array.isArray(item.explanationSteps) ? item.explanationSteps.filter((step): step is string => typeof step === 'string' && Boolean(step.trim())).map((step) => step.trim()) : [];
    const learningOutcomes = Array.isArray(item.learningOutcomes) ? item.learningOutcomes.filter((outcome): outcome is string => typeof outcome === 'string' && Boolean(outcome.trim())).map((outcome) => outcome.trim()) : [];
    const difficulty = item.difficulty;

    if (stem.length < 20) issues.push(label + ': soru kökü çok kısa veya boş.');
    if (![4, 5].includes(options.length) || options.some((option) => !option)) issues.push(label + ': dört veya beş dolu seçenek gerekli.');
    const normalizedOptions = options.map((option) => option.toLocaleLowerCase('tr-TR'));
    if (new Set(normalizedOptions).size !== normalizedOptions.length) issues.push(label + ': seçenekler birbirinden farklı olmalı.');
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) issues.push(label + ': doğru cevap indeksi geçersiz.');
    if (explanation.length < 30) issues.push(label + ': açıklama yeterli uzunlukta değil.');
    if (explanationSteps.length < 2) issues.push(label + ': en az iki çözüm adımı gerekli.');
    if (learningOutcomes.length === 0) issues.push(label + ': ölçülen kazanım belirtilmemiş.');
    if (!['Kolay', 'Orta', 'Zor'].includes(String(difficulty))) issues.push(label + ': zorluk düzeyi geçersiz.');

    const normalizedStem = stem.replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
    if (normalizedStem && seenStems.has(normalizedStem)) issues.push(label + ': aynı istekte tekrar eden soru kökü.');
    if (normalizedStem) seenStems.add(normalizedStem);

    if (stem && [4, 5].includes(options.length) && Number.isInteger(correctIndex) && correctIndex >= 0 && correctIndex < options.length && explanation) {
      questions.push({
        topicLabel: typeof item.topicLabel === 'string' ? item.topicLabel.trim() : undefined,
        difficulty: difficulty as Difficulty,
        stem,
        passage: typeof item.passage === 'string' ? item.passage.trim() : undefined,
        options,
        correctIndex,
        explanation,
        explanationSteps,
        learningOutcomes,
        assessmentSkills: Array.isArray(item.assessmentSkills) ? item.assessmentSkills.filter((skill): skill is string => typeof skill === 'string') : undefined,
      });
    }
  });

  return { questions, issues };
}
