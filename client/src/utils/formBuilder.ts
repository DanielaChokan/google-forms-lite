import type { CreateFormInput, Question, QuestionType } from "../types";

const OPTION_BASED_QUESTION_TYPES: QuestionType[] = [
  "MULTIPLE_CHOICE",
  "CHECKBOX",
];

export const supportsOptions = (type: QuestionType): boolean =>
  OPTION_BASED_QUESTION_TYPES.includes(type);

export const createEmptyQuestion = (type: QuestionType): Question => ({
  id: crypto.randomUUID(),
  text: "",
  type,
  options: supportsOptions(type) ? [""] : [],
});

export const buildCreateFormPayload = (
  title: string,
  description: string,
  questions: Question[],
): CreateFormInput => ({
  title,
  description,
  questions: questions.map((question) => ({
    text: question.text,
    type: question.type,
    options: question.options,
  })),
});