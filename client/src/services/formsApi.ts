import { createApi } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn } from "@reduxjs/toolkit/query/react";
import type {
  CreateFormInput,
  Form,
  SubmitResponseInput,
  Response,
} from "../types";

interface GraphQLResponse<T> {
  data: T;
  errors?: unknown;
}

interface GraphQLRequestArgs {
  query: string;
  variables?: object;
}

const graphqlBaseQuery =
  (): BaseQueryFn<GraphQLRequestArgs, unknown, unknown> =>
  async ({ query, variables }) => {
    try {
      const res = await fetch("/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables }),
      });

      const json: GraphQLResponse<unknown> = await res.json();
      if (json.errors) {
        return { error: json.errors };
      }
      return { data: json.data };
    } catch (err) {
      return { error: err };
    }
  };

export const formsApi = createApi({
  reducerPath: "formsApi",
  tagTypes: ["Forms"],
  baseQuery: graphqlBaseQuery(),
  endpoints: (builder) => ({
    getForms: builder.query<Form[], void>({
      query: () => ({
        query: `
          query {
            forms {
              id
              title
              description
              questions {
                id
                text
                type
                options
              }
            }
          }
        `,
      }),
      transformResponse: (response: { forms: Form[] }) => response.forms,
      providesTags: ["Forms"],
    }),
    getForm: builder.query<Form, string>({
      query: (id) => ({
        query: `
          query($id: ID!) {
            form(id: $id) {
              id
              title
              description
              questions {
                id
                text
                type
                options
              }
            }
          }
        `,
        variables: { id },
      }),
      transformResponse: (response: { form: Form }) => response.form,
    }),
    createForm: builder.mutation<Form, CreateFormInput>({
      query: (body) => ({
        query: `
          mutation($title: String!, $description: String, $questions: [QuestionInput!]) {
            createForm(title: $title, description: $description, questions: $questions) {
              id
              title
              description
              questions {
                id
                text
                type
                options
              }
            }
          }
        `,
        variables: body,
      }),
      transformResponse: (response: { createForm: Form }) =>
        response.createForm,
      invalidatesTags: ["Forms"],
    }),
    submitResponse: builder.mutation<Response, SubmitResponseInput>({
      query: (body) => ({
        query: `
          mutation($formId: ID!, $answers: [AnswerInput!]!) {
            submitResponse(formId: $formId, answers: $answers) {
              formId
              answers {
                questionId
                value
              }
            }
          }
        `,
        variables: body,
      }),
      transformResponse: (response: { submitResponse: Response }) =>
        response.submitResponse,
    }),
    getResponses: builder.query<Response[], string>({
      query: (formId) => ({
        query: `
      query($formId: ID!) {
        responses(formId: $formId) {
          formId
          answers {
            questionId
            value
          }
        }
      }
    `,
        variables: { formId },
      }),
      transformResponse: (response: { responses: Response[] }) =>
        response.responses,
    }),
  }),
});

export const {
  useGetFormsQuery,
  useGetFormQuery,
  useCreateFormMutation,
  useSubmitResponseMutation,
  useGetResponsesQuery,
} = formsApi;