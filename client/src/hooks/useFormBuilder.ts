import { useState } from "react";
import type { Question, QuestionType } from "../types";
import {
  buildCreateFormPayload,
  createEmptyQuestion,
} from "../utils/formBuilder";
import { useCreateFormMutation } from "../services/formsApi";

export const useFormBuilder = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);

  const [createForm, { isLoading, isError }] = useCreateFormMutation();

  const addQuestion = (type: QuestionType) => {
    setQuestions((prev) => [...prev, createEmptyQuestion(type)]);
  };

  const updateQuestionText = (questionId: string, text: string) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId ? { ...question, text } : question,
      ),
    );
  };

  const addOption = (questionId: string) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId
          ? { ...question, options: [...(question.options ?? []), ""] }
          : question,
      ),
    );
  };

  const updateOption = (
    questionId: string,
    optionIndex: number,
    value: string,
  ) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId
          ? {
              ...question,
              options: (question.options ?? []).map((option, index) =>
                index === optionIndex ? value : option,
              ),
            }
          : question,
      ),
    );
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    setQuestions((prev) =>
      prev.map((question) => {
        if (question.id !== questionId) return question;

        const options = question.options ?? [];
        if (options.length <= 1) {
          return question;
        }

        return {
          ...question,
          options: options.filter((_, index) => index !== optionIndex),
        };
      }),
    );
  };

  const removeQuestion = (questionId: string) => {
    setQuestions((prev) =>
      prev.filter((question) => question.id !== questionId),
    );
  };

  const submitForm = async () => {
    const payload = buildCreateFormPayload(title, description, questions);

    await createForm(payload).unwrap();
    setTitle("");
    setDescription("");
    setQuestions([]);
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    questions,
    addQuestion,
    updateQuestionText,
    addOption,
    updateOption,
    removeOption,
    removeQuestion,
    submitForm,
    isLoading,
    isError,
  };
};
