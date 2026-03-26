import React from "react";
import { Link } from "react-router-dom";
import styles from "./FormList.module.css";
import type { Form } from "../types";

type FormListProps = {
  forms: Form[];
};

const FormList: React.FC<FormListProps> = ({ forms }) => {
  const hasForms = forms.length > 0;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Your Forms</h1>
        <p>
          {hasForms
            ? "Choose a form to fill or inspect submitted responses."
            : "No forms yet"}
        </p>
        <Link className={styles.createButton} to="/forms/new">
          Create New Form
        </Link>
      </div>

      <div className={styles.grid}>
        {forms.map((form) => (
          <div key={form.id} className={styles.formItem}>
            <div className={styles.formTitle}>{form.title}</div>
            <div className={styles.formDescription}>
              {form.description || "No description yet."}
            </div>
            <div className={styles.actions}>
              <Link className={styles.button} to={`/forms/${form.id}/fill`}>
                View Form
              </Link>
              <Link className={styles.buttonSecondary} to={`/forms/${form.id}/responses`}>
                View Responses
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FormList;