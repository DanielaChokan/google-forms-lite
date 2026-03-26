# Google Forms Lite (Monorepo)

The project is implemented as a monorepo with two workspaces:
- client: React + TypeScript + Redux Toolkit (RTK Query) + React Router + CSS
- server: Node.js + Express + GraphQL + in-memory storage
 

## Project structure
```
root 
│── client # React application 
│── server # GraphQL API 
│── package.json 
│── README.md
```


## Installation

### Clone the repository:
git clone https://github.com/DanielaChokan/google-forms-lite.git
cd google-forms-lite

### Install dependencies:
npm install


## Run Project

### Recommended (from root)

```bash
npm run dev
```

This command runs both the client and server simultaneously.

### Fallback (run separately)

If needed, you can run them separately:

```bash
npm run dev --workspace=server
npm run dev --workspace=client
```


## URLs

- Client app: http://localhost:5173
- GraphQL endpoint: http://localhost:4000/graphql


## Features

- Create forms with the following question types:
	- TEXT
	- MULTIPLE_CHOICE
	- CHECKBOX
	- DATE
- View the list of all forms
- Fill out forms
- Save and view responses


## Available Pages

- / - list of all forms
- /forms/new - form builder
- /forms/:id/fill - form filling
- /forms/:id/responses - view responses


## GraphQL Operations

### Queries

- forms
- form(id: ID!)
- responses(formId: ID!)

### Mutations

- createForm(title: String!, description: String, questions: [QuestionInput])
- submitResponse(formId: ID!, answers: [AnswerInput])


## Data Storage

The server uses in-memory storage. All data will be lost after the server restarts.


## Shared types between Client and Server

- Common domain types are extracted into a separate workspace package `@google-forms-lite/shared`.
- Both client and server import the same Form, Question, Answer, and Response types to avoid duplication.
- This approach reduces the risk of inconsistencies between layers when the data model changes.