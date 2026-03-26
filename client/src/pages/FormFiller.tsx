import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFormFill } from "../hooks/useFormFill";
import styles from "./FormFiller.module.css";
import type { Question } from "../types";

type SubmitStatus = "idle" | "success" | "error";

const FormFiller: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const {
    form,
    answers,
    isLoading,
    isError,
    isSubmitting,
    submitError,
    handleChange,
    handleCheckboxChange,
    submitFormResponse,
  } = useFormFill(id);

  if (isLoading) return <p>Loading form...</p>;
  if (isError || !form) return <p>Error loading form.</p>;

  const handleSubmit = async () => {
    try {
      setSubmitStatus("idle");
      await submitFormResponse();
      setSubmitStatus("success");

      redirectTimerRef.current = setTimeout(() => {
        navigate("/");
      }, 1800);
    } catch (err) {
      console.error(err);
      setSubmitStatus("error");
    }
  };

  return (
    <div className={styles.container}>
      <h1>{form.title}</h1>
      <p>{form.description}</p>

      {form.questions.map((q: Question) => (
        <div key={q.id} className={styles.questionItem}>
          <label>{q.text}</label>

          {q.type === "TEXT" && (
            <input
              type="text"
              value={(answers[q.id] as string) ?? ""}
              onChange={(e) => handleChange(q.id, e.target.value)}
            />
          )}

          {q.type === "DATE" && (
            <input
              type="date"
              value={(answers[q.id] as string) ?? ""}
              onChange={(e) => handleChange(q.id, e.target.value)}
            />
          )}

          {q.type === "MULTIPLE_CHOICE" &&
            (q.options ?? []).map((opt: string) => (
              <div key={opt}>
                <input
                  type="radio"
                  name={q.id}
                  value={opt}
                  checked={answers[q.id] === opt}
                  onChange={(e) => handleChange(q.id, e.target.value)}
                />
                <label>{opt}</label>
              </div>
            ))}

          {q.type === "CHECKBOX" &&
            (q.options ?? []).map((opt: string) => {
              const selected = (answers[q.id] as string[]) ?? [];
              return (
                <div key={opt}>
                  <input
                    type="checkbox"
                    value={opt}
                    checked={selected.includes(opt)}
                    onChange={(e) =>
                      handleCheckboxChange(q.id, opt, e.target.checked)
                    }
                  />
                  <label>{opt}</label>
                </div>
              );
            })}
        </div>
      ))}

      <button onClick={handleSubmit} disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>

      {submitStatus === "success" && (
        <p className={`${styles.status} ${styles.statusSuccess}`}>
          Form submitted successfully! Redirecting to home...
        </p>
      )}

      {(submitStatus === "error" || submitError) && (
        <p className={`${styles.status} ${styles.statusError}`}>
          Error submitting form. Please try again.
        </p>
      )}
    </div>
  );
};

export default FormFiller;
