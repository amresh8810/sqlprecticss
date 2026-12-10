Build an Interactive SQL Revision & Hands-on Practice Environment

Act as a Senior SQL Developer, Database Engineer, Data Analytics Mentor, UI/UX Designer, and Full-Stack Developer.

I am preparing for Data Analyst and Data Scientist interviews. I have already studied SQL, but I want to revise every topic systematically, strengthen my conceptual understanding, and gain practical hands-on experience by writing SQL queries.

I will provide you with my SQL cheatsheet. Your first responsibility is to thoroughly analyze that cheatsheet and use it as the primary source for designing my complete SQL revision curriculum.

I do NOT want a basic notes website or a collection of random SQL questions.

I want you to build a complete, interactive SQL Learning & Revision Lab that feels like a personal SQL classroom combined with a practical coding environment.

1. FIRST: ANALYZE MY SQL CHEATSHEET

Before developing the application:

1. Read the entire SQL cheatsheet carefully.
2. Identify every topic, subtopic, function, command, syntax, and concept.
3. Organize all topics into logical learning modules.
4. Identify prerequisite topics and arrange them in a sensible learning sequence.
5. Identify any important SQL topics missing from the cheatsheet.
6. Separate topics explicitly covered in my cheatsheet from additional recommended topics.
7. Do not silently skip any topic, even if it appears basic.
8. Do not unnecessarily duplicate topics.

Create a complete SQL learning roadmap based on this analysis.

My cheatsheet should be the foundation of the curriculum, not a limitation.

2. DOCUMENTATION STRUCTURE — KEEP EVERYTHING IN SEPARATE FILES

I want clean, maintainable documentation.

Create the following folder structure:

SQL-REVISION-LAB/
|
|-- README.md
|
|-- 01_Learning_Roadmap/
|   |-- complete_roadmap.md
|   |-- topic_checklist.md
|   |-- learning_progress.md
|
|-- 02_Concept_Notes/
|   |-- module_01.md
|   |-- module_02.md
|   |-- module_03.md
|   |-- ...
|
|-- 03_Hands_On_Practice/
|   |-- module_01_practice.sql
|   |-- module_02_practice.sql
|   |-- module_03_practice.sql
|   |-- ...
|
|-- 04_Revision_Summaries/
|   |-- quick_revision.md
|   |-- important_syntax.md
|   |-- common_mistakes.md
|   |-- interview_revision.md
|
|-- 05_Datasets/
|   |-- schema.sql
|   |-- sample_data.sql
|   |-- dataset_documentation.md
|
|-- 06_Assessments/
|   |-- module_quizzes.md
|   |-- topic_challenges.md
|   |-- final_sql_assessment.md
|
|-- 07_Progress_Tracking/
    |-- completed_topics.md
    |-- mistakes_log.md
    |-- revision_history.md

Adapt the number of module files based on the actual topics found in my cheatsheet.

IMPORTANT:
- Keep learning notes, quick revision summaries, and hands-on SQL exercises in separate files.
- Every module must have its own documentation and practice SQL file.
- Do not put everything into one enormous Markdown file.
- Maintain consistent formatting across all documentation.
- Update progress documentation as I complete topics.

3. LEARNING ENVIRONMENT — HOW EACH TOPIC MUST BE TAUGHT

For every SQL topic, follow this exact teaching structure.

A. CONCEPT EXPLANATION
- Explain the concept in beginner-friendly but technically accurate language.
- Explain why it exists and what problem it solves.
- Explain when and where it is used in real-world data analytics.
- Explain its importance in Data Analyst interviews.

B. SYNTAX
- Show the standard SQL syntax.
- Explain each component of the syntax.
- Mention important rules and restrictions.

C. PRACTICAL EXAMPLES

Provide at least three progressively difficult examples:
1. Basic example.
2. Intermediate example.
3. Real-world business scenario.

For every example:
- Show the SQL query.
- Explain the query line by line.
- Show the expected output.
- Explain why that output is produced.

D. COMMON MISTAKES

Explain:
- Frequently made mistakes.
- Incorrect syntax.
- Logical mistakes.
- Performance-related mistakes where relevant.
- How to identify and correct them.

E. QUICK REVISION

At the end of every topic, include:
- Important points.
- Syntax to remember.
- Common interview questions.
- A short memory trick where appropriate.

4. HANDS-ON SQL PRACTICE ENVIRONMENT

This is one of the most important requirements.

I want to actually write SQL queries, not simply read solutions.

Build an interactive SQL editor inside the website.

Preferred database: SQLite for an easy, self-contained practice environment. If another SQL engine is more appropriate for the topics in my cheatsheet, explain why before choosing it.

The environment must include:
- SQL code editor with syntax highlighting.
- Run Query button.
- Reset Query button.
- Query output displayed in a results table.
- Error messages when queries fail.
- Execution feedback.
- Sample database tables.
- Table structure viewer.
- Ability to inspect table data.
- Ability to write multiple queries.
- Ability to modify and experiment with queries.

Where technically feasible, use a browser-compatible SQL engine such as SQLite WASM so queries execute locally without requiring a backend.

Do not create a fake SQL editor that only displays predefined outputs. Queries must actually execute against the database.

DATASET DESIGN

Create realistic relational datasets suitable for Data Analyst interview preparation.

Use a business-oriented e-commerce database containing tables such as:
- customers
- orders
- order_items
- products
- categories
- payments
- employees
- departments

Include:
- Primary keys.
- Foreign keys.
- Appropriate data types.
- NULL values.
- Duplicate-looking business records where relevant.
- Different order statuses.
- Multiple customers and orders.
- Realistic business data.

Ensure that the datasets are interconnected and useful for practicing JOINs, aggregations, subqueries, window functions, CTEs, and other advanced topics.

Provide enough records to make analytical queries meaningful, but keep the application lightweight.

5. PROGRESSIVE PRACTICE SYSTEM

For every topic, create exercises in three difficulty levels.

LEVEL 1 — BEGINNER
- Basic syntax understanding.
- Simple query-writing exercises.
- Identify correct SQL statements.

LEVEL 2 — INTERMEDIATE
- Multi-condition queries.
- Combining multiple concepts.
- Practical data manipulation and analysis.

LEVEL 3 — ADVANCED
- Business-oriented analytical problems.
- Complex SQL queries.
- Interview-style challenges.
- Optimization and logical reasoning where relevant.

Every exercise should contain:
1. Problem statement.
2. Business context.
3. Relevant table names.
4. Expected output description.
5. Hints (progressively revealed).
6. SQL editor.
7. Run and validate functionality.
8. Correct solution.
9. Detailed solution explanation.

IMPORTANT:
Do not reveal the solution immediately.

I should first attempt the problem independently. Provide hints only when I request them, and reveal the solution only when I explicitly request it.

For automatically graded exercises, validate the actual query result rather than checking whether my query matches a particular string. Different valid SQL approaches should be accepted when they produce the correct result.

6. INTERACTIVE LEARNING WORKFLOW

Organize the learning experience into the following sequence:

STEP 1: LEARN
Read the detailed explanation of the topic.

STEP 2: UNDERSTAND
Go through examples and inspect their outputs.

STEP 3: PRACTICE
Solve exercises independently using the SQL editor.

STEP 4: TEST YOURSELF
Complete a short topic quiz without looking at notes.

STEP 5: REVISE
Review the quick revision summary and important syntax.

STEP 6: MARK COMPLETE
Mark the topic as completed only after I have understood it and completed its practice.

I should be able to navigate between topics, revisit completed topics, and repeat exercises.

Do not automatically mark a topic complete just because I opened it.

7. PROGRESS TRACKING

Build a proper progress-tracking dashboard.

Track:
- Total topics.
- Completed topics.
- Topics in progress.
- Topics not started.
- Exercises attempted.
- Exercises solved correctly.
- Quiz scores.
- Topic-wise accuracy.
- Weak topics.
- Last revision date.
- Overall curriculum completion percentage.

Create a mistakes log where I can record:
- Question.
- My incorrect approach.
- Correct approach.
- Why I made the mistake.
- What I learned.

Provide a revision system that helps me revisit weak topics.

DATA PERSISTENCE — CRITICAL REQUIREMENT

I do not want to lose my progress when:
- Switching browsers.
- Switching devices.
- Refreshing the page.
- Closing the browser.
- Reopening the website later.

Do not rely only on localStorage.

Use a robust persistence architecture:
- Supabase as the preferred cloud database.
- Authentication with a simple login system.
- Store topic progress, exercise attempts, quiz scores, and mistakes in the cloud.
- Support synchronization across devices.
- Handle temporary internet disconnections gracefully.
- Avoid overwriting newer progress with older local data.
- Provide loading, synchronization, and error states.

If Supabase credentials are unavailable, build a working local-first version and clearly explain how to configure cloud synchronization later. Never pretend cloud persistence is working without actual configuration.

8. INTERVIEW PREPARATION MODE

Create a dedicated SQL Interview Preparation section.

Include questions covering:
- SQL fundamentals.
- Filtering and sorting.
- Aggregate functions.
- Joins.
- Subqueries.
- CTEs.
- Window functions.
- CASE statements.
- NULL handling.
- Date and string functions.
- Data cleaning.
- Query optimization.
- Real-world business analysis.

Include:
- Conceptual questions.
- Query-writing questions.
- Output prediction questions.
- Debugging questions.
- Scenario-based questions.

Organize questions into beginner, intermediate, and advanced levels.

Include a timed mock assessment with a final score and topic-wise performance report.

9. USER INTERFACE AND DESIGN

Create a modern, professional learning dashboard.

Design inspiration:
- LeetCode.
- DataCamp.
- Mode SQL Tutorial.
- Notion.

Visual requirements:
- Clean dashboard.
- Professional dark/light theme.
- Sidebar navigation.
- Module-wise learning roadmap.
- Interactive SQL editor.
- Results table.
- Progress charts.
- Searchable documentation.
- Topic completion indicators.
- Responsive layout for desktop, tablet, and mobile.

The interface should prioritize readability and practical learning rather than unnecessary animations.

10. TECHNICAL REQUIREMENTS

Preferred stack:
- React or Next.js.
- TypeScript.
- Tailwind CSS.
- Browser-compatible SQLite engine.
- Monaco Editor or CodeMirror for SQL editing.
- Supabase for cloud persistence and authentication.
- Recharts for progress visualization.

DEPLOYMENT
- Prepare the application for free-tier hosting on Vercel.
- Keep the architecture lightweight.
- Include an environment variable example file.
- Write clear setup and deployment instructions.
- Never expose secret API keys in frontend code.

Use reusable components and clean code architecture.

11. QUALITY ASSURANCE

Before declaring the application complete:

1. Verify that every topic from my cheatsheet is included.
2. Verify that every topic has its own notes and practice file.
3. Verify that the SQL editor executes real queries.
4. Verify that all sample tables and relationships work.
5. Test JOINs, aggregations, subqueries, CTEs, and window functions where supported.
6. Test exercise validation.
7. Test progress persistence.
8. Test page refresh and navigation.
9. Test responsive design.
10. Fix errors before considering the project complete.

Do not use dummy buttons or non-functional features.

12. HOW I WANT YOU TO WORK

Do not rush into generating the entire application without first understanding my cheatsheet.

Follow these milestones:

MILESTONE 1 — CHEATSHEET ANALYSIS
- Read my uploaded SQL cheatsheet.
- Extract all topics and subtopics.
- Create a categorized curriculum.
- Identify missing recommended topics.
- Show me the proposed roadmap.
- Wait for my approval.

MILESTONE 2 — DOCUMENTATION CREATION
- Create the folder structure.
- Generate detailed concept notes.
- Generate separate practice SQL files.
- Generate quick revision summaries.
- Create realistic datasets.

MILESTONE 3 — SQL PRACTICE ENGINE
- Build the actual SQL editor.
- Connect it to the sample database.
- Implement query execution and result rendering.
- Implement exercise validation and hints.

MILESTONE 4 — LEARNING DASHBOARD
- Build navigation.
- Implement learning workflow.
- Add progress tracking.
- Add mistakes log and revision system.

MILESTONE 5 — CLOUD PERSISTENCE
- Configure Supabase architecture.
- Implement authentication and synchronization.
- Handle offline and error scenarios.

MILESTONE 6 — TESTING AND DEPLOYMENT
- Test all functionalities.
- Fix issues.
- Prepare Vercel deployment.
- Provide setup documentation.

Do not skip milestones. Show me what you have completed at each stage.

If you encounter a technical limitation, explain it and implement the best reliable alternative instead of creating a fake feature.

FINAL EXPECTATION

I want this project to become my personal SQL revision platform, which I can use throughout my Data Analyst and Data Scientist career.

My objective is not just to memorize SQL syntax.

I want to:
- Understand every SQL concept deeply.
- Write queries independently.
- Solve real-world analytical problems.
- Develop strong SQL problem-solving skills.
- Prepare confidently for technical interviews.
- Have organized documentation that I can revisit anytime.

START WITH MILESTONE 1.

First analyze my uploaded SQL cheatsheet, then present the complete learning roadmap for my approval. Do not start coding until I approve the roadmap.


============================================================
QUICK START GUIDE — HOW TO USE THIS PROMPT
============================================================

This guide is for the person using this SQL Revision Lab prompt.

WHAT YOU NEED
1. This prompt file: SQL_Revision_Lab_Antigravity_Prompt.txt
2. Your original SQL cheatsheet (PDF, DOCX, image, or other readable format).
3. Google Antigravity installed and ready to use.

STEP 1 — OPEN YOUR PROJECT
- Open Google Antigravity.
- Create a new project/workspace.
- Choose an empty folder for the SQL Revision Lab project.
- Give the project a clear name, such as SQL-REVISION-LAB.

STEP 2 — PROVIDE THE FILES
- Attach or make available this prompt file to Antigravity.
- Upload your original SQL cheatsheet as a separate file.
- Make sure Antigravity can actually read the cheatsheet. Do not assume that mentioning a file makes it accessible.
- If your cheatsheet has multiple pages or files, provide all of them.

STEP 3 — START WITH THE ROADMAP
Send Antigravity this message:

"Read the complete instructions in SQL_Revision_Lab_Antigravity_Prompt.txt and analyze my uploaded SQL cheatsheet. Start with Milestone 1 only. Extract every topic and subtopic, distinguish cheatsheet topics from additional recommended topics, and show me the proposed learning roadmap. Do not write application code or proceed to Milestone 2 until I approve the roadmap."

STEP 4 — REVIEW THE ROADMAP CAREFULLY
Before approving, check that:
- Every topic and subtopic from your cheatsheet is included.
- Similar topics are grouped logically without being accidentally omitted.
- Beginner topics come before topics that depend on them.
- Additional recommended topics are clearly labelled as additions.
- The roadmap includes both learning notes and hands-on practice.

If anything is missing, ask Antigravity to correct the roadmap before approving it.

STEP 5 — APPROVE ONE MILESTONE AT A TIME
Once the roadmap is correct, use clear approval messages, for example:

"APPROVED — START MILESTONE 2."

After reviewing the documentation, continue with:

"APPROVED — START MILESTONE 3."

Repeat this process for each milestone. Review the work before allowing Antigravity to move forward. This helps prevent it from building the wrong curriculum or skipping important requirements.

STEP 6 — CONFIGURE CLOUD SAVING
The project can be developed locally first. For cross-device progress synchronization:
- Create a Supabase project when you are ready to configure cloud persistence.
- Add the required project URL and public/anonymous key to the local environment file, following the application's setup instructions.
- Never paste a service-role key or other secret key into frontend code or a public repository.
- Configure authentication and database permissions as documented by the application.
- Test that progress saved on one device appears after signing in on another device.

If Supabase is not configured, understand that local progress may remain limited to that browser/device. Do not assume cross-device synchronization is active until it has been tested.

STEP 7 — TEST BEFORE DEPLOYING
Ask Antigravity to verify:
- SQL queries really execute against the sample database.
- Incorrect queries show useful errors.
- Exercises validate query results, not just exact query text.
- Progress remains after a refresh.
- Login and cloud synchronization work if configured.
- The application works on mobile and desktop.
- All documentation and SQL files are present.

STEP 8 — DEPLOY AND KEEP A BACKUP
- Follow the project's Vercel deployment instructions.
- Add environment variables through Vercel project settings, not by committing secrets.
- Test the deployed website after deployment.
- Keep the project source code and documentation backed up in a Git repository.
- Export or back up important learning progress periodically.

HOW TO USE THE SQL REVISION LAB AFTER IT IS BUILT
For each topic, follow this order:
1. Learn the concept from the notes.
2. Read and understand the examples.
3. Open the SQL editor and try the exercises yourself.
4. Request a hint only if you are stuck.
5. Reveal the solution only after making an honest attempt.
6. Complete the topic quiz.
7. Review the quick summary and record mistakes.
8. Mark the topic complete only when you are confident.

A GOOD RULE TO FOLLOW
Do not measure progress by how many notes you have read. Measure it by whether you can write the SQL query independently, explain why it works, and adapt it to a different business problem.

TROUBLESHOOTING
- If Antigravity cannot read the cheatsheet, re-upload it in a supported format and ask it to confirm the number of pages and topics it could access.
- If the generated editor shows sample results without executing your query, do not accept it. Ask for a real browser-based SQL execution engine.
- If progress is only saved in localStorage, cloud synchronization has not been implemented. Ask Antigravity to complete and test the Supabase integration.
- If a feature is unfinished, ask Antigravity to list what works, what does not, and what remains before claiming the project is complete.

END OF QUICK START GUIDE
============================================================
