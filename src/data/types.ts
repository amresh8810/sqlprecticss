export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type TopicStatus = 'not_started' | 'in_progress' | 'completed';

export type WorkflowStep =
  | 'learn'
  | 'understand'
  | 'practice'
  | 'test'
  | 'revise'
  | 'complete';

export interface PracticalExample {
  id: string;
  level: DifficultyLevel;
  title: string;
  businessQuestion: string;
  query: string;
  lineByLine: { line: string; explanation: string }[];
  expectedOutputSummary: string;
  whyItWorks: string;
}

export interface PracticeExercise {
  id: string;
  moduleId: string;
  level: DifficultyLevel;
  title: string;
  problemStatement: string;
  businessContext: string;
  relevantTables: string[];
  expectedOutputDescription: string;
  starterSql: string;
  hints: string[];
  solutionSql: string;
  solutionExplanation: string;
  orderMatters?: boolean;
  ignoreColumnNames?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SyntaxComponent {
  part: string;
  meaning: string;
}

export interface CommonMistakeItem {
  title: string;
  category: 'Syntax' | 'Logical' | 'Performance';
  wrongSql: string;
  whyWrong: string;
  fixedSql: string;
  howToIdentify: string;
}

export interface CurriculumModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  track: 'Core Foundation' | 'Recommended Addition';
  estimatedMinutes: number;
  prerequisites: string[];
  subtopics: string[];
  conceptExplanation: {
    overview: string;
    whyItExists: string;
    realWorldAnalyticsUse: string;
    interviewImportance: string;
  };
  syntax: {
    standardSyntax: string;
    components: SyntaxComponent[];
    rulesAndRestrictions: string[];
  };
  examples: PracticalExample[];
  commonMistakes: CommonMistakeItem[];
  quickRevision: {
    keyPoints: string[];
    syntaxToRemember: string;
    interviewQuestions: { question: string; conciseAnswer: string }[];
    memoryTrick: string;
  };
  exercises: PracticeExercise[];
  quiz: QuizQuestion[];
}

export type InterviewQuestionType =
  | 'Conceptual'
  | 'Query-Writing'
  | 'Output-Prediction'
  | 'Debugging'
  | 'Scenario-Based';

export type InterviewTopicCategory =
  | 'SQL Fundamentals'
  | 'Filtering & Sorting'
  | 'Aggregate Functions'
  | 'Joins'
  | 'Subqueries'
  | 'CTEs'
  | 'Window Functions'
  | 'CASE Statements'
  | 'NULL Handling'
  | 'Date & String Functions'
  | 'Data Cleaning'
  | 'Query Optimization'
  | 'Real-World Business Analysis';

export interface InterviewQuestion {
  id: string;
  category: InterviewTopicCategory;
  type: InterviewQuestionType;
  level: DifficultyLevel;
  title: string;
  prompt: string;
  codeSnippet?: string;
  relevantTables?: string[];
  options?: string[];
  correctOptionIndex?: number;
  starterSql?: string;
  solutionSql?: string;
  orderMatters?: boolean;
  answerExplanation: string;
  followUpTip: string;
}

export interface MistakeEntry {
  id: string;
  timestamp: string;
  moduleId: string;
  topicTitle: string;
  question: string;
  incorrectApproach: string;
  correctApproach: string;
  whyMade: string;
  whatLearned: string;
  resolved: boolean;
}

export interface ExerciseAttemptRecord {
  attempted: boolean;
  solved: boolean;
  attemptsCount: number;
  lastSql?: string;
  lastUpdated: string;
}

export interface QuizAttemptRecord {
  score: number;
  total: number;
  answers: Record<string, number>;
  completedAt: string;
}

export interface MockAssessmentResult {
  id: string;
  completedAt: string;
  durationSeconds: number;
  score: number;
  total: number;
  categoryBreakdown: Record<string, { correct: number; total: number }>;
}

export interface UserProgressState {
  version: number;
  updatedAt: string;
  userName: string;
  topicStatuses: Record<string, TopicStatus>;
  topicStepVisited: Record<string, WorkflowStep[]>;
  lastRevisedAt: Record<string, string>;
  exerciseAttempts: Record<string, ExerciseAttemptRecord>;
  quizAttempts: Record<string, QuizAttemptRecord>;
  mistakesLog: MistakeEntry[];
  mockAssessments: MockAssessmentResult[];
  savedQueries: { id: string; title: string; sql: string; savedAt: string }[];
}
