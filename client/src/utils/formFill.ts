import type { Form, Question, SubmitResponseInput } from "../types";

export type AnswerValue = string | string[];

type AnswersByQuestion = Record<string, AnswerValue>;

const normalizeAnswerValue = (question: Question, answer: AnswerValue | undefined): string => {
  if (question.type === "CHECKBOX") {
    return Array.isArray(answer) ? answer.join(", ") : "";
  }

  return typeof answer === "string" ? answer : "";
};

const hasMeaningfulAnswer = (
  question: Question,
  answer: AnswerValue | undefined,
): boolean => {
  if (question.type === "CHECKBOX") {
    return Array.isArray(answer) && answer.length > 0;
  }

  return typeof answer === "string" && answer.trim().length > 0;
};

export const buildSubmitResponsePayload = (
  form: Form,
  answers: AnswersByQuestion,
): SubmitResponseInput => ({
  formId: form.id,
  answers: form.questions
    .filter((question) => hasMeaningfulAnswer(question, answers[question.id]))
    .map((question) => ({
      questionId: question.id,
      value: normalizeAnswerValue(question, answers[question.id]),
    })),
});

export const toggleCheckboxAnswer = (
  selectedOptions: string[],
  option: string,
  isChecked: boolean,
): string[] => {
  if (isChecked) {
    return selectedOptions.includes(option)
      ? selectedOptions
      : [...selectedOptions, option];
  }

  return selectedOptions.filter((value) => value !== option);
};