import React from "react";
import { useNavigate } from "react-router-dom";
import { useFormBuilder } from "../hooks/useFormBuilder";
import styles from "./FormBuilder.module.css";

const FormBuilder: React.FC = () => {
  const navigate = useNavigate();

  const {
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
  } = useFormBuilder();

  const handleSubmit = async () => {
    try {
      await submitForm();
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Error creating form.");
    }
  };

  return (
    <div className={styles.container}>
      <h1>Create New Form</h1>

      <div className={styles.inputGroup}>
        <label className={styles.label}>Title</label>
        <input
          className={styles.input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label}>Description</label>
        <textarea
          className={styles.textarea}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className={styles.inputGroup}>
        <h2>Questions</h2>
        <div className={styles.questionButtons}>
          <button className={styles.button} onClick={() => addQuestion("TEXT")}>
            Add Text Question
          </button>
          <button
            className={styles.button}
            onClick={() => addQuestion("MULTIPLE_CHOICE")}
          >
            Add Multiple Choice
          </button>
          <button
            className={styles.button}
            onClick={() => addQuestion("CHECKBOX")}
          >
            Add Checkbox
          </button>
          <button className={styles.button} onClick={() => addQuestion("DATE")}>
            Add Date
          </button>
        </div>
        
        {questions.map((q) => {
          const isOptionsQuestion =
            q.type === "MULTIPLE_CHOICE" || q.type === "CHECKBOX";
          const options = q.options ?? [];

          return (
            <div key={q.id} className={styles.questionItem}>
              <input
                className={styles.input}
                placeholder="Question text"
                value={q.text}
                onChange={(e) => updateQuestionText(q.id, e.target.value)}
              />

              {isOptionsQuestion &&
                options.map((opt, idx) => (
                  <div key={idx} className={styles.optionRow}>
                    <input
                      className={styles.optionInput}
                      placeholder={`Option ${idx + 1}`}
                      value={opt}
                      onChange={(e) => updateOption(q.id, idx, e.target.value)}
                    />
                    <button
                      type="button"
                      className={`${styles.button} ${styles.buttonDanger}`}
                      onClick={() => removeOption(q.id, idx)}
                      disabled={options.length <= 1}
                      title={
                        options.length <= 1
                          ? "At least one option is required"
                          : "Remove this option"
                      }
                    >
                      Remove Option
                    </button>
                  </div>
                ))}

              {isOptionsQuestion && (
                <button
                  type="button"
                  className={styles.button}
                  onClick={() => addOption(q.id)}
                >
                  Add Option
                </button>
              )}

              <button
                type="button"
                className={`${styles.button} ${styles.buttonSecondary}`}
                onClick={() => removeQuestion(q.id)}
              >
                Remove Question
              </button>
            </div>
          );
        })}
      </div>

      <button
        className={styles.button}
        onClick={handleSubmit}
        disabled={isLoading}
      >
        {isLoading ? "Saving..." : "Save Form"}
      </button>
      {isError && <p className={styles.error}>Error saving form.</p>}
    </div>
  );
};

export default FormBuilder;
