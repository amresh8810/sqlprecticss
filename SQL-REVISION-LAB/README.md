# SQL Revision Lab — Data Analyst & Data Scientist Curriculum

Welcome to your structured SQL revision repository and interactive SQLite practice environment.

## Architecture & Folders
- `01_Learning_Roadmap/`: Complete learning sequence, core vs recommended topics, and live checklists.
- `02_Concept_Notes/`: Deep-dive module guides following the 5-part teaching framework (Concept, Syntax, Examples, Mistakes, Quick Revision).
- `03_Hands_On_Practice/`: Runnable SQLite exercise scripts across Beginner, Intermediate, and Advanced tiers.
- `04_Revision_Summaries/`: Rapid pre-interview cheat sheets, syntax cards, and trap checklists.
- `05_Datasets/`: Relational schema (`schema.sql`), realistic e-commerce & company seed data (`sample_data.sql`), and table dictionary.
- `06_Assessments/`: Module quizzes, topic challenges, and final mock assessment bank.
- `07_Progress_Tracking/`: Completed topics, personal mistakes log, and revision history.

## Local Setup & Vercel Deployment
1. Run `npm install` and `npm run dev` to launch locally on port 3000.
2. Queries execute directly inside your browser via SQLite WebAssembly (`sql.js`)—no backend database needed for practice.
3. Optional cloud sync: copy `.env.example` to `.env`, supply `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, and create the `sql_lab_progress` table documented in the app's Cloud Sync settings.
