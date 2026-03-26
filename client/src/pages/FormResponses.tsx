import { useParams } from "react-router-dom";
import styles from "./FormResponses.module.css";
import type { Question } from "../types";
import { useGetFormQuery, useGetResponsesQuery } from "../services/formsApi";

const FormResponses = () => {
  const { id } = useParams<{ id: string }>();
  const shouldSkipQueries = !id;

  const {
    data: formData,
    isLoading: isFormLoading,
    isError: formError,
  } = useGetFormQuery(id ?? "", { skip: shouldSkipQueries });

  const {
    data: responses,
    isLoading: isResponsesLoading,
    isError: responsesError,
  } = useGetResponsesQuery(id ?? "", { skip: shouldSkipQueries });

  if (!id) return <p>Invalid form id.</p>;
  if (isFormLoading || isResponsesLoading) return <p>Loading...</p>;
  if (formError || responsesError || !formData || !responses) {
    return <p>Error loading data.</p>;
  }

  const form = formData;

  return (
    <div className={styles.container}>
      <h1>Responses for: {form.title}</h1>

      {responses.length === 0 ? (
        <p>No responses yet.</p>
      ) : (
        responses.map((response, idx) => (
          <div key={idx} className={styles.responseItem}>
            <h3>Response #{idx + 1}</h3>
            {response.answers.map((ans) => {
              const question = form.questions.find(
                (q: Question) => q.id === ans.questionId,
              );

              return (
                <div key={ans.questionId} className={styles.answerItem}>
                  <strong>{question?.text}:</strong> {ans.value}
                </div>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
};

export default FormResponses;