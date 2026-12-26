import type { Question } from '../types';
import { isValidQuestion } from './state';

export interface QuestionBankAudit {
  errors: string[];
  total: number;
  byTrack: Record<string, number>;
  answerPositions: Record<string, number[]>;
}

/** Structural QA for active questions; this deliberately does not claim semantic proof. */
export function auditQuestionBank(questions: readonly Question[]): QuestionBankAudit {
  const errors: string[] = [];
  const ids = new Set<string>();
  const byTrack: Record<string, number> = {};
  const answerPositions: Record<string, number[]> = {};

  for (const question of questions) {
    if (!isValidQuestion(question as unknown)) {
      const questionId = (question as { id?: string }).id ?? '(no id)';
      errors.push(`${questionId}: soru alanları veya cevap indeksi geçersiz.`);
      continue;
    }

    if (ids.has(question.id)) errors.push(`${question.id}: yinelenen soru kimliği.`);
    ids.add(question.id);

    const optionSet = new Set(question.options.map((option) =>
      option.trim().toLocaleLowerCase('tr-TR'),
    ));
    if (optionSet.size !== question.options.length) {
      errors.push(`${question.id}: seçenek metinleri birbirini tekrar ediyor.`);
    }

    byTrack[question.track] = (byTrack[question.track] ?? 0) + 1;
    const group = `${question.track}:${question.options.length}`;
    const counts = answerPositions[group] ?? Array.from({ length: question.options.length }, () => 0);
    counts[question.correctIndex] += 1;
    answerPositions[group] = counts;
  }

  for (const [group, counts] of Object.entries(answerPositions)) {
    const spread = Math.max(...counts) - Math.min(...counts);
    if (spread > 1) {
      errors.push(`${group}: doğru cevap konumları dengeli değil (${counts.join('/')}).`);
    }
  }

  return { errors, total: questions.length, byTrack, answerPositions };
}
