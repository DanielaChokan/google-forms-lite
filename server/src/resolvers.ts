import {
  QUESTION_TYPES,
  type CreateFormInput,
  type Form,
  type FormResponse,
  type Question,
  type QuestionType,
  type SubmitResponseInput,
} from "@google-forms-lite/shared";
import { forms, responses } from "./store";

type FormByIdArgs = {
  id: string;
};

type ResponsesArgs = {
  formId: string;
};

type CreateFormArgs = {
  title: CreateFormInput["title"];
  description?: CreateFormInput["description"];
  questions?: CreateFormInput["questions"];
};

type SubmitResponseArgs = {
  formId: SubmitResponseInput["formId"];
  answers: SubmitResponseInput["answers"];
};

type RootResolvers = {
  forms: () => Form[];
  form: (args: FormByIdArgs) => Form | undefined;
  responses: (args: ResponsesArgs) => FormResponse[];
  createForm: (args: CreateFormArgs) => Form;
  submitResponse: (args: SubmitResponseArgs) => FormResponse;
};

const isQuestionType = (value: string): value is QuestionType => {
  return QUESTION_TYPES.includes(value as QuestionType);
};

const OPTION_BASED_TYPES: ReadonlySet<QuestionType> = new Set([
  "MULTIPLE_CHOICE",
  "CHECKBOX",
]);

const isOptionBasedType = (type: QuestionType): boolean => {
  return OPTION_BASED_TYPES.has(type);
};

const DATE_VALUE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidDateValue = (value: string): boolean => {
  if (!DATE_VALUE_REGEX.test(value)) {
    return false;
  }

  const [yearText, monthText, dayText] = value.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day
  );
};

const normalizeOptions = (options: string[] | undefined): string[] => {
  const trimmedOptions = (options ?? []).map((option) => option.trim());
  const nonEmptyOptions = trimmedOptions.filter((option) => option.length > 0);

  return Array.from(new Set(nonEmptyOptions));
};

const parseCheckboxAnswer = (value: string): string[] => {
  if (value.trim().length === 0) {
    return [];
  }

  return value
    .split(",")
    .map((option) => option.trim())
    .filter((option) => option.length > 0);
};

const isBlankAnswerValue = (value: string): boolean => {
  return value.trim().length === 0;
};

export const root: RootResolvers = {
  forms: () => forms,

  form: ({ id }) => forms.find((form) => form.id === id),

  responses: ({ formId }) => responses.filter((response) => response.formId === formId),

  createForm: ({ title, description, questions }) => {
    const normalizedTitle = title.trim();
    if (normalizedTitle.length === 0) {
      throw new Error("Form title cannot be empty");
    }

    const normalizedQuestions: Question[] = (questions ?? []).map((question, index) => {
      if (!isQuestionType(question.type)) {
        throw new Error(`Invalid question type: ${question.type}`);
      }

      const normalizedQuestionText = question.text.trim();
      if (normalizedQuestionText.length === 0) {
        throw new Error(`Question #${index + 1} text cannot be empty`);
      }

      const normalizedQuestion: Question = {
        id: String(index + 1),
        text: normalizedQuestionText,
        type: question.type,
      };

      if (isOptionBasedType(question.type)) {
        const normalizedQuestionOptions = normalizeOptions(question.options);
        if (normalizedQuestionOptions.length === 0) {
          throw new Error(`Question #${index + 1} must contain at least one non-empty option`);
        }

        normalizedQuestion.options = normalizedQuestionOptions;
      }

      return normalizedQuestion;
    });

    const newForm: Form = {
      id: String(forms.length + 1),
      title: normalizedTitle,
      description: description?.trim() ?? "",
      questions: normalizedQuestions,
    };

    forms.push(newForm);
    return newForm;
  },

  submitResponse: ({ formId, answers }) => {
    const targetForm = forms.find((form) => form.id === formId);
    if (!targetForm) {
      throw new Error(`Form with id ${formId} was not found`);
    }

    const questionById = new Map(
      targetForm.questions.map((question) => [question.id, question] as const),
    );

    const answeredQuestionIds = new Set<string>();

    for (const answer of answers) {
      const targetQuestion = questionById.get(answer.questionId);
      if (!targetQuestion) {
        throw new Error(
          `Question with id ${answer.questionId} does not belong to form ${formId}`,
        );
      }

      if (answeredQuestionIds.has(answer.questionId)) {
        throw new Error(`Duplicate answer for question ${answer.questionId}`);
      }

      answeredQuestionIds.add(answer.questionId);

      if (isBlankAnswerValue(answer.value)) {
        continue;
      }

      if (targetQuestion.type === "DATE" && !isValidDateValue(answer.value)) {
        throw new Error(
          `Invalid date value for question ${answer.questionId}. Expected YYYY-MM-DD`,
        );
      }

      if (targetQuestion.type === "MULTIPLE_CHOICE") {
        const options = targetQuestion.options ?? [];
        if (!options.includes(answer.value)) {
          throw new Error(
            `Invalid option for question ${answer.questionId}. Value must match one of the configured options`,
          );
        }
      }

      if (targetQuestion.type === "CHECKBOX") {
        const options = new Set(targetQuestion.options ?? []);
        const selectedOptions = parseCheckboxAnswer(answer.value);
        for (const selectedOption of selectedOptions) {
          if (!options.has(selectedOption)) {
            throw new Error(
              `Invalid checkbox option for question ${answer.questionId}: ${selectedOption}`,
            );
          }
        }
      }
    }

    const newResponse: FormResponse = {
      formId,
      answers,
    };

    responses.push(newResponse);
    return newResponse;
  },
};