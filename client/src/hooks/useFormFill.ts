import { useState } from "react";

import {
  buildSubmitResponsePayload,
  toggleCheckboxAnswer,
  type AnswerValue,
} from "../utils/formFill";
import { useGetFormQuery, useSubmitResponseMutation } from "../services/formsApi";

type AnswersByQuestion = Record<string, AnswerValue>;

export const useFormFill = (formId: string | undefined) => {
  const [answers, setAnswers] = useState<AnswersByQuestion>({});

  const shouldSkipFormQuery = !formId;
  const { data: form, isLoading, isError } = useGetFormQuery(formId ?? "", {
    skip: shouldSkipFormQuery,
  });

  const [submitResponse, { isLoading: isSubmitting, isError: submitError }] =
    useSubmitResponseMutation();

  const handleChange = (questionId: string, value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleCheckboxChange = (
    questionId: string,
    option: string,
    isChecked: boolean,
  ) => {
    setAnswers((prev) => {
      const selectedOptions = (prev[questionId] as string[]) ?? [];
      const nextSelectedOptions = toggleCheckboxAnswer(
        selectedOptions,
        option,
        isChecked,
      );

      return { ...prev, [questionId]: nextSelectedOptions };
    });
  };

  const submitFormResponse = async () => {
    if (!form) {
      throw new Error("Form is not loaded");
    }

    const payload = buildSubmitResponsePayload(form, answers);
    await submitResponse(payload).unwrap();
    setAnswers({});
  };

  return {
    form,
    answers,
    isLoading,
    isError,
    isSubmitting,
    submitError,
    handleChange,
    handleCheckboxChange,
    submitFormResponse,
  };
};