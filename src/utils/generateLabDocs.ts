import { CURRICULUM_MODULES } from '../data/curriculum';
import { INTERVIEW_QUESTIONS } from '../data/interviewQuestions';
import { CurriculumModule, UserProgressState } from '../data/types';
import { SCHEMA_SQL, SEED_SQL } from '../db/dataset';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function renderModuleMarkdown(m: CurriculumModule): string {
  const lines: string[] = [];
  lines.push(`# Module ${pad2(m.number)}: ${m.title}`);
  lines.push(`> ${m.subtitle}`);
  lines.push(`- **Track**: ${m.track}`);
  lines.push(`- **Estimated Study Time**: ${m.estimatedMinutes} minutes`);
  lines.push(
    `- **Prerequisites**: ${m.prerequisites.length ? m.prerequisites.join(', ') : 'None (Starting Module)'}`
  );
  lines.push('');
  lines.push('## Subtopics Covered');
  for (const s of m.subtopics) lines.push(`- ${s}`);
  lines.push('');
  lines.push('## A. Concept Explanation');
  lines.push(`### Overview\n${m.conceptExplanation.overview}\n`);
  lines.push(`### Why It Exists\n${m.conceptExplanation.whyItExists}\n`);
  lines.push(`### Real-World Data Analytics Use\n${m.conceptExplanation.realWorldAnalyticsUse}\n`);
  lines.push(`### Interview Importance\n${m.conceptExplanation.interviewImportance}\n`);
  lines.push('## B. Syntax');
  lines.push('```sql\n' + m.syntax.standardSyntax + '\n```\n');
  lines.push('### Syntax Components');
  for (const c of m.syntax.components) {
    lines.push(`- **${c.part}**: ${c.meaning}`);
  }
  lines.push('\n### Rules & Restrictions');
  for (const r of m.syntax.rulesAndRestrictions) {
    lines.push(`- ${r}`);
  }
  lines.push('');
  lines.push('## C. Practical Examples');
  for (const ex of m.examples) {
    lines.push(`### ${ex.level}: ${ex.title}`);
    lines.push(`**Business Question:** ${ex.businessQuestion}\n`);
    lines.push('```sql\n' + ex.query + '\n```\n');
    lines.push('**Line-by-Line Breakdown:**');
    for (const l of ex.lineByLine) {
      lines.push(`- \`${l.line}\` — ${l.explanation}`);
    }
    lines.push(`\n**Expected Output:** ${ex.expectedOutputSummary}`);
    lines.push(`**Why It Works:** ${ex.whyItWorks}\n`);
  }
  lines.push('## D. Common Mistakes');
  for (const cm of m.commonMistakes) {
    lines.push(`### ${cm.title} (${cm.category})`);
    lines.push('**Incorrect SQL:**\n```sql\n' + cm.wrongSql + '\n```');
    lines.push(`**Why It Fails:** ${cm.whyWrong}\n`);
    lines.push('**Corrected SQL:**\n```sql\n' + cm.fixedSql + '\n```');
    lines.push(`**How to Spot It:** ${cm.howToIdentify}\n`);
  }
  lines.push('## E. Quick Revision');
  lines.push('### Key Points');
  for (const k of m.quickRevision.keyPoints) lines.push(`- ${k}`);
  lines.push('\n### Syntax to Remember\n```sql\n' + m.quickRevision.syntaxToRemember + '\n```\n');
  lines.push('### Common Interview Questions');
  for (const iq of m.quickRevision.interviewQuestions) {
    lines.push(`- **Q:** ${iq.question}\n  **A:** ${iq.conciseAnswer}`);
  }
  lines.push(`\n**Memory Trick:** ${m.quickRevision.memoryTrick}\n`);
  return lines.join('\n');
}

function renderModulePracticeSql(m: CurriculumModule): string {
  const lines: string[] = [];
  lines.push(`-- ============================================================================`);
  lines.push(`-- Module ${pad2(m.number)} Hands-On Practice: ${m.title}`);
  lines.push(`-- Database Engine: SQLite 3 (NovaCommerce Analytics Schema)`);
  lines.push(`-- ============================================================================\n`);
  for (const ex of m.exercises) {
    lines.push(`-- [${ex.level.toUpperCase()}] ${ex.title}`);
    lines.push(`-- Tables: ${ex.relevantTables.join(', ')}`);
    lines.push(`-- Problem: ${ex.problemStatement}`);
    lines.push(`-- Context: ${ex.businessContext}`);
    lines.push(`-- Expected Output: ${ex.expectedOutputDescription}`);
    lines.push('');
    lines.push(`-- Reference Solution:`);
    lines.push(ex.solutionSql);
    lines.push(`-- Explanation: ${ex.solutionExplanation}\n`);
  }
  return lines.join('\n');
}

export function buildLabDocumentationFiles(progress?: UserProgressState): Record<string, string> {
  const files: Record<string, string> = {};

  files['SQL-REVISION-LAB/README.md'] = `# SQL Revision Lab — Data Analyst & Data Scientist Curriculum

Welcome to your structured SQL revision repository and interactive SQLite practice environment.

## Architecture & Folders
- \`01_Learning_Roadmap/\`: Complete learning sequence, core vs recommended topics, and live checklists.
- \`02_Concept_Notes/\`: Deep-dive module guides following the 5-part teaching framework (Concept, Syntax, Examples, Mistakes, Quick Revision).
- \`03_Hands_On_Practice/\`: Runnable SQLite exercise scripts across Beginner, Intermediate, and Advanced tiers.
- \`04_Revision_Summaries/\`: Rapid pre-interview cheat sheets, syntax cards, and trap checklists.
- \`05_Datasets/\`: Relational schema (\`schema.sql\`), realistic e-commerce & company seed data (\`sample_data.sql\`), and table dictionary.
- \`06_Assessments/\`: Module quizzes, topic challenges, and final mock assessment bank.
- \`07_Progress_Tracking/\`: Completed topics, personal mistakes log, and revision history.

## Local Setup & Vercel Deployment
1. Run \`npm install\` and \`npm run dev\` to launch locally on port 3000.
2. Queries execute directly inside your browser via SQLite WebAssembly (\`sql.js\`)—no backend database needed for practice.
3. Optional cloud sync: copy \`.env.example\` to \`.env\`, supply \`VITE_SUPABASE_URL\` and \`VITE_SUPABASE_ANON_KEY\`, and create the \`sql_lab_progress\` table documented in the app's Cloud Sync settings.
`;

  // 01_Learning_Roadmap
  const coreMods = CURRICULUM_MODULES.filter((m) => m.track === 'Core Foundation');
  const recMods = CURRICULUM_MODULES.filter((m) => m.track === 'Recommended Addition');

  files['SQL-REVISION-LAB/01_Learning_Roadmap/complete_roadmap.md'] = `# Complete SQL Learning Roadmap

## Core Foundation Modules (Modules 01–08)
${coreMods
  .map(
    (m) =>
      `### ${pad2(m.number)}. ${m.title} (${m.estimatedMinutes} min)\n- ${m.subtitle}\n- Prerequisites: ${m.prerequisites.length ? m.prerequisites.join(', ') : 'None'}\n- Subtopics: ${m.subtopics.join(' | ')}`
  )
  .join('\n\n')}

## Recommended Additions for Data Analyst Interviews (Modules 09–10)
${recMods
  .map(
    (m) =>
      `### ${pad2(m.number)}. ${m.title} (${m.estimatedMinutes} min)\n- ${m.subtitle}\n- Prerequisites: ${m.prerequisites.join(', ')}\n- Subtopics: ${m.subtopics.join(' | ')}`
  )
  .join('\n\n')}
`;

  files['SQL-REVISION-LAB/01_Learning_Roadmap/topic_checklist.md'] = `# SQL Topic Checklist

${CURRICULUM_MODULES.map((m) => {
  const status = progress?.topicStatuses[m.id] ?? 'not_started';
  const mark = status === 'completed' ? 'x' : status === 'in_progress' ? '~' : ' ';
  return `- [${mark}] Module ${pad2(m.number)}: ${m.title} (${m.track})\n${m.subtopics.map((s) => `  - ${s}`).join('\n')}`;
}).join('\n\n')}
`;

  const completedCount = CURRICULUM_MODULES.filter(
    (m) => progress?.topicStatuses[m.id] === 'completed'
  ).length;
  files['SQL-REVISION-LAB/01_Learning_Roadmap/learning_progress.md'] = `# Learning Progress Snapshot

- **Learner**: ${progress?.userName || 'Local Learner'}
- **Last Updated**: ${progress?.updatedAt || new Date().toISOString()}
- **Completed Modules**: ${completedCount} / ${CURRICULUM_MODULES.length}
- **Completion Rate**: ${Math.round((completedCount / CURRICULUM_MODULES.length) * 100)}%
`;

  // 02_Concept_Notes & 03_Hands_On_Practice
  for (const m of CURRICULUM_MODULES) {
    files[`SQL-REVISION-LAB/02_Concept_Notes/module_${pad2(m.number)}.md`] = renderModuleMarkdown(m);
    files[`SQL-REVISION-LAB/03_Hands_On_Practice/module_${pad2(m.number)}_practice.sql`] =
      renderModulePracticeSql(m);
  }

  // 04_Revision_Summaries
  files['SQL-REVISION-LAB/04_Revision_Summaries/quick_revision.md'] = `# Quick Revision Master Sheet

${CURRICULUM_MODULES.map(
  (m) =>
    `## Module ${pad2(m.number)}: ${m.title}\n${m.quickRevision.keyPoints.map((k) => `- ${k}`).join('\n')}\n- **Memory Trick**: ${m.quickRevision.memoryTrick}`
).join('\n\n')}
`;

  files['SQL-REVISION-LAB/04_Revision_Summaries/important_syntax.md'] = `# Important SQL Syntax Reference

${CURRICULUM_MODULES.map(
  (m) =>
    `## Module ${pad2(m.number)}: ${m.title}\n\`\`\`sql\n${m.quickRevision.syntaxToRemember}\n\`\`\``
).join('\n\n')}
`;

  files['SQL-REVISION-LAB/04_Revision_Summaries/common_mistakes.md'] = `# Common SQL Mistakes & How to Avoid Them

${CURRICULUM_MODULES.map(
  (m) =>
    `## Module ${pad2(m.number)}: ${m.title}\n${m.commonMistakes
      .map(
        (cm) =>
          `### ${cm.title} [${cm.category}]\n- **Why Wrong:** ${cm.whyWrong}\n- **Fix:** ${cm.howToIdentify}\n\`\`\`sql\n${cm.fixedSql}\n\`\`\``
      )
      .join('\n\n')}`
).join('\n\n')}
`;

  files['SQL-REVISION-LAB/04_Revision_Summaries/interview_revision.md'] = `# Interview Quick Revision Q&A

${CURRICULUM_MODULES.map(
  (m) =>
    `## Module ${pad2(m.number)}: ${m.title}\n${m.quickRevision.interviewQuestions
      .map((q) => `- **${q.question}**\n  ${q.conciseAnswer}`)
      .join('\n')}`
).join('\n\n')}
`;

  // 05_Datasets
  files['SQL-REVISION-LAB/05_Datasets/schema.sql'] = SCHEMA_SQL.trim() + '\n';
  files['SQL-REVISION-LAB/05_Datasets/sample_data.sql'] = SEED_SQL.trim() + '\n';
  files['SQL-REVISION-LAB/05_Datasets/dataset_documentation.md'] = `# NovaCommerce Analytics Dataset Documentation

This relational SQLite database models an e-commerce & corporate operations company with 8 interconnected tables:

1. **departments** (5 rows): \`dept_id\` (PK), \`dept_name\`, \`location\`, \`annual_budget\`.
2. **employees** (10 rows): \`emp_id\` (PK), \`full_name\`, \`email\` (nullable), \`dept_id\` (FK), \`manager_id\` (self-FK, NULL for CEO), \`role\`, \`salary\`, \`hire_date\`.
3. **categories** (6 rows): \`category_id\` (PK), \`category_name\`, \`parent_category_id\` (self-FK).
4. **products** (10 rows): \`product_id\` (PK), \`sku\`, \`product_name\`, \`category_id\` (FK), \`unit_price\`, \`cost_price\`, \`stock_qty\`, \`is_active\`. Includes 1 legacy inactive product never ordered (\`product_id = 210\`).
5. **customers** (12 rows): \`customer_id\` (PK), \`full_name\`, \`email\` (nullable), \`city\`, \`country\`, \`segment\`, \`signup_date\`, \`referred_by\` (self-FK). Includes duplicate-name business edge case ('Ananya Sharma' in Bengaluru & Delhi) and 2 zero-order signups (IDs 10, 12).
6. **orders** (20 rows): \`order_id\` (PK), \`customer_id\` (FK), \`order_date\`, \`status\` (\`completed\`, \`shipped\`, \`processing\`, \`cancelled\`, \`returned\`), \`discount_pct\` (nullable), \`shipping_fee\`, \`sales_rep_id\` (nullable FK).
7. **order_items** (30 rows): \`order_item_id\` (PK), \`order_id\` (FK), \`product_id\` (FK), \`quantity\`, \`unit_price\`.
8. **payments** (20 rows): \`payment_id\` (PK), \`order_id\` (FK), \`payment_date\`, \`payment_method\`, \`amount\`, \`payment_status\` (\`paid\`, \`failed\`, \`refunded\`). Includes retry pattern on \`order_id = 1013\`.
`;

  // 06_Assessments
  files['SQL-REVISION-LAB/06_Assessments/module_quizzes.md'] = `# Module Quizzes

${CURRICULUM_MODULES.map(
  (m) =>
    `## Module ${pad2(m.number)}: ${m.title}\n${m.quiz
      .map(
        (q, idx) =>
          `${idx + 1}. **${q.question}**\n${q.options.map((o, oi) => `   - ${String.fromCharCode(65 + oi)}) ${o}`).join('\n')}\n   - *Answer:* ${String.fromCharCode(65 + q.correctIndex)} — ${q.explanation}`
      )
      .join('\n\n')}`
).join('\n\n')}
`;

  files['SQL-REVISION-LAB/06_Assessments/topic_challenges.md'] = `# Progressive Topic Challenges

${CURRICULUM_MODULES.map(
  (m) =>
    `## Module ${pad2(m.number)}: ${m.title}\n${m.exercises
      .map(
        (ex) =>
          `### [${ex.level}] ${ex.title}\n- **Problem:** ${ex.problemStatement}\n- **Context:** ${ex.businessContext}\n- **Expected Output:** ${ex.expectedOutputDescription}`
      )
      .join('\n\n')}`
).join('\n\n')}
`;

  files['SQL-REVISION-LAB/06_Assessments/final_sql_assessment.md'] = `# Final SQL Interview Mock Assessment Bank

${INTERVIEW_QUESTIONS.map(
  (iq, idx) =>
    `## ${idx + 1}. [${iq.level} · ${iq.category} · ${iq.type}] ${iq.title}\n${iq.prompt}\n\n- **Explanation:** ${iq.answerExplanation}\n- **Follow-up Tip:** ${iq.followUpTip}`
).join('\n\n')}
`;

  // 07_Progress_Tracking
  const completedModules = CURRICULUM_MODULES.filter(
    (m) => progress?.topicStatuses[m.id] === 'completed'
  );
  files['SQL-REVISION-LAB/07_Progress_Tracking/completed_topics.md'] = `# Completed Topics

${
  completedModules.length
    ? completedModules
        .map(
          (m) =>
            `- Module ${pad2(m.number)}: ${m.title} (Last revised: ${progress?.lastRevisedAt[m.id] || 'Recorded'})`
        )
        .join('\n')
    : 'No modules marked complete yet. Complete exercises and topic quizzes in the SQL Revision Lab to unlock mastery.'
}
`;

  files['SQL-REVISION-LAB/07_Progress_Tracking/mistakes_log.md'] = `# Personal SQL Mistakes Log

${
  progress?.mistakesLog.length
    ? progress.mistakesLog
        .map(
          (entry) =>
            `## ${entry.topicTitle} (${entry.timestamp})\n- **Question:** ${entry.question}\n- **My Incorrect Approach:**\n\`\`\`sql\n${entry.incorrectApproach}\n\`\`\`\n- **Correct Approach:**\n\`\`\`sql\n${entry.correctApproach}\n\`\`\`\n- **Why It Happened:** ${entry.whyMade}\n- **Key Takeaway:** ${entry.whatLearned}`
        )
        .join('\n\n')
    : 'No mistakes logged yet. Whenever you hit a logical trap or wrong query, log it here for spaced revision.'
}
`;

  files['SQL-REVISION-LAB/07_Progress_Tracking/revision_history.md'] = `# Revision History

${
  progress && Object.keys(progress.lastRevisedAt).length
    ? Object.entries(progress.lastRevisedAt)
        .map(([modId, ts]) => `- **${modId}**: Revised on ${ts}`)
        .join('\n')
    : 'Revision timestamps will appear here as you study and review modules.'
}
`;

  return files;
}
