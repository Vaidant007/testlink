# 📝 TestLink

**Ask Claude. Share a link. Know what to reteach.**

TestLink turns a Claude chat into a live, auto-graded test with topic-wise reports for coaching teachers. The app has **no AI inside it**: Claude does the writing and advice on the user’s own plan, while the app stores, grades and calculates.

🔗 **Live app:** https://testlink-tau-one.vercel.app

**Jump to:** [Why](#-why-not-just-claude) · [Features](#-features) · [How it works](#-how-it-works) · [Try it](#-try-it) · [Setup](#-run-your-own-copy) · [Code](#-project-structure) · [Data](#-data-model) · [Security](#-security) · [Next steps](#-next-steps)

## 💡 Why not just Claude?

Claude can write a test, but the chat alone does not give a teacher:

- a live link that many students can open
- an answer key kept on the server until a student submits
- a stored record of every attempt
- topic scores calculated across several tests

## ✨ Features

| For | What they can do |
|---|---|
| Teacher | Review and edit Claude’s draft, publish it, copy the student link, see scores and most-missed questions |
| Student | Answer one question at a time, track progress, review mistakes after submitting |
| Claude | Create tests, analyse results, save a report |
| Report | Topic circles, student breakdowns, action plan, save as PDF |

## ⚙ How it works

```mermaid
sequenceDiagram
    participant T as Teacher
    participant C as Claude
    participant A as TestLink
    participant S as Student
    T->>C: “Make a test on Optics”
    C->>A: create_test (saved as draft)
    T->>A: Edit and publish
    S->>A: Open link and submit answers
    A-->>S: Score and answer review
    T->>C: “Analyse my tests”
    C->>A: get_analysis
    A-->>C: Topic and student scores
    C->>A: save_report (summary and action plan)
    A-->>T: Report link
```

### The MCP tools

| Tool | Input | Result |
|---|---|---|
| `create_test` | title, questions (question, topic, 4 options, answer 0–3) | Saves a draft and returns its Test ID |
| `get_analysis` | test IDs (optional; defaults to the 5 most recently attempted) | Topic and student percentages |
| `save_report` | title, summary, action plan, test IDs (optional) | Saves a report and returns its link |

<details>
<summary><b>How is a test graded?</b></summary>

The student page receives only questions and options. On submit, the server compares the answers with the stored key, saves the attempt and returns the score and review.
</details>

<details>
<summary><b>Who calculates and who advises?</b></summary>

Plain code (`lib/analysis.js`) calculates the percentages. Claude reads them and writes the summary and action plan.
</details>

## 🚀 Try it

1. In Claude, open **Settings → Connectors → Add custom connector**.
2. Name it `TestLink` and use `https://testlink-tau-one.vercel.app/api/mcp?key=YOUR_KEY` (the key is shared privately).
3. In a new chat, switch TestLink on and ask:
   > Use TestLink to create a 5-question Class 12 test on Current Electricity.
4. Open `/teacher`, log in with the test password, then edit and publish.
5. Copy the student link and submit an attempt.
6. Ask Claude:
   > Use TestLink to analyse my tests and save a report.

## 🛠 Run your own copy

**You need:** Node.js 22 or later, a Firebase project with Firestore, a Vercel account and Claude with custom connectors.

```bash
git clone https://github.com/Vaidant007/testlink.git
cd testlink
npm install
```

Set these environment variables in Vercel (or in `.env.local` for local runs):

| Variable | Value |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | The full service account JSON, on one line in `.env.local` |
| `TEACHER_PASSWORD` | Password for the teacher page |
| `MCP_KEY` | A long random string of letters and numbers |

```bash
npm run dev
```

To deploy, import the repo into Vercel. In your own copy, replace `testlink-tau-one.vercel.app` in `app/api/mcp/route.js` with your domain.

> ⚠ Never commit the service account file, passwords or keys.

**Built with:** Next.js, Firebase Firestore, Vercel, `mcp-handler`, the MCP server SDK and Zod.

## 📁 Project structure

```
app/
  page.js                 Home page
  globals.css             Styles
  teacher/page.js         Edit, publish, results
  t/[id]/page.js          Student quiz
  report/[id]/page.js     Analysis report
  api/mcp/route.js        Tools Claude can call
  api/teacher/route.js    Password-protected teacher data
  api/student/route.js    Questions and grading
  api/report/route.js     Report data
lib/
  firebase.js             Database connection
  analysis.js             Score calculations
```

## 🗃 Data model

| Collection | Fields |
|---|---|
| `tests` | title, questions, published, createdAt |
| `attempts` | testId, name, answers, score, total, createdAt |
| `reports` | title, summary, actionPlan, tests, topics, students, createdAt |

## 🔐 Security

- The MCP endpoint requires a secret key.
- The teacher API requires a password.
- The database is read and written by the server, using a secret service account.
- Drafts are not visible to students.

## 🔭 Next steps

1. **Teacher logins**, so each teacher has a private account and MCP key.
2. **Private reports** and one attempt per student.
3. **Timer, diagrams and equation formatting** for board-style papers.
4. **Class and batch tracking**, to show progress on each topic over time.
5. **Parent summaries** that are easy to share on WhatsApp.
6. **Pilot with coaching centres** and use their feedback to set pricing.
