import type { BackupPayload, Category, PromptItem } from '../types/prompt';

const DB_NAME = 'promptvault-db';
const DB_VERSION = 1;
const STORE_PROMPTS = 'prompts';
const STORE_CATEGORIES = 'categories';
const STORE_META = 'meta';

const LS_PROMPTS_KEY = 'promptvault_prompts_v1';
const LS_CATEGORIES_KEY = 'promptvault_categories_v1';
const LS_SEEDED_KEY = 'promptvault_seeded_v1';
const LS_SEED_VERSION_KEY = 'promptvault_seed_version';

const CURRENT_SEED_VERSION = 4;

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'teaching', name: 'Teaching & Tutoring', color: 'indigo', isDefault: true },
  { id: 'visual', name: 'Visual', color: 'teal', isDefault: true },
];

export function createStarterPrompts(now = Date.now()): PromptItem[] {
  return [
    {
      id: 'tutor-lesson-plan',
      title: 'Structured Lesson Plan Builder',
      content:
        'Act as an experienced curriculum designer. Create a {{DURATION_MINUTES}}-minute lesson plan for {{GRADE_LEVEL}} students on {{TOPIC}} ({{SUBJECT}}). Format with clear time allocations: (1) 2–3 measurable learning objectives, (2) a 5-minute warm-up hook, (3) step-by-step direct instruction with key talking points, (4) a guided practice activity, and (5) a 2-question exit ticket with answers.',
      categoryId: 'teaching',
      tags: ['lesson-plan', 'planning', 'teaching'],
      isPinned: true,
      copyCount: 0,
      createdAt: now - 86400000 * 19,
      updatedAt: now - 3600000 * 1,
    },
    {
      id: 'tutor-simple-explainer',
      title: 'Patient 1-on-1 Concept Explainer',
      content:
        'Act as a patient 1-on-1 tutor. Explain {{TOPIC}} ({{SUBJECT}}) to a {{GRADE_LEVEL}} student who is confused about {{SPECIFIC_CONFUSION}}. Use warm, simple language, one relatable real-life analogy, 3–4 short bulleted steps, and end with 2 quick check-in questions (with hidden/separated answers) to verify understanding.',
      categoryId: 'teaching',
      tags: ['tutoring', 'explanation', '1-on-1'],
      isPinned: true,
      copyCount: 0,
      createdAt: now - 86400000 * 18,
      updatedAt: now - 3600000 * 2,
    },
    {
      id: 'tutor-step-walkthrough',
      title: 'Step-by-Step Problem Walkthrough',
      content:
        'Solve {{PROBLEM_STATEMENT}} ({{SUBJECT}}, {{GRADE_LEVEL}}) step by step. For each step, show the working on the left/top and explain the "why" behind it. Highlight the #1 mistake students make on this problem type, then provide 1 similar practice problem with the final answer only.',
      categoryId: 'teaching',
      tags: ['problem-solving', 'steps', 'practice'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 17,
      updatedAt: now - 3600000 * 3,
    },
    {
      id: 'tutor-worksheet-generator',
      title: 'Graduated Practice Worksheet',
      content:
        'Generate a printable {{NUM_QUESTIONS}}-question practice worksheet on {{TOPIC}} ({{SUBJECT}}, {{GRADE_LEVEL}} / {{CURRICULUM_OR_BOARD}}). Divide questions into 3 progressive tiers: Tier 1 (Foundational Warm-Up), Tier 2 (Core Exam Standard), and Tier 3 (Challenge Extension). Place a complete Answer Key with brief step-by-step solutions at the end.',
      categoryId: 'teaching',
      tags: ['worksheet', 'homework', 'practice'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 16,
      updatedAt: now - 3600000 * 4,
    },
    {
      id: 'tutor-quiz-maker',
      title: 'Quick Quiz & Marking Key',
      content:
        'Create a {{QUESTION_COUNT}}-question diagnostic quiz on {{TOPIC}} for {{GRADE_LEVEL}} ({{SUBJECT}}), mixing multiple-choice, fill-in-the-blank, and short-answer items. Show exact mark allocations per question, and include a structured Marking Key with partial-credit guidelines and common wrong-answer diagnostics.',
      categoryId: 'teaching',
      tags: ['quiz', 'assessment', 'test'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 15,
      updatedAt: now - 3600000 * 5,
    },
    {
      id: 'tutor-parent-update',
      title: 'Parent Progress Update Message',
      content:
        'Draft a concise, professional WhatsApp/email progress update to the parents of {{STUDENT_NAME}} ({{GRADE_LEVEL}}, {{SUBJECT}}) based on these rough notes — Strengths: {{STRENGTHS_NOTES}}; Focus area: {{IMPROVEMENT_NOTES}}. Keep the tone warm and collaborative, and suggest one specific 10-minute daily habit they can support at home.',
      categoryId: 'teaching',
      tags: ['parents', 'communication', 'progress'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 14,
      updatedAt: now - 3600000 * 6,
    },
    {
      id: 'tutor-homework-feedback',
      title: 'Encouraging Homework Feedback',
      content:
        'Write encouraging, actionable feedback for {{STUDENT_NAME}} ({{GRADE_LEVEL}}) on their {{TOPIC}} assignment based on these notes — Done well: {{STRENGTHS_NOTES}}; Errors: {{MISTAKES_NOTES}}. Praise specific effort first, gently clarify the misconception without giving away every answer, and give 1 concrete next step for revision.',
      categoryId: 'teaching',
      tags: ['feedback', 'homework', 'encouragement'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 13,
      updatedAt: now - 3600000 * 7,
    },
    {
      id: 'tutor-differentiated-levels',
      title: '3-Level Differentiated Explanation',
      content:
        'Explain {{TOPIC}} ({{SUBJECT}}) across three distinct comprehension tiers tailored around {{GRADE_LEVEL}}: (1) Foundational (concrete, jargon-free, visual metaphor), (2) Grade-Level Standard (curriculum-aligned definitions and mechanics), and (3) Advanced Extension (edge cases, deeper "why," and cross-topic links).',
      categoryId: 'teaching',
      tags: ['differentiation', 'adaptive', 'levels'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 12,
      updatedAt: now - 3600000 * 8,
    },
    {
      id: 'tutor-exam-cheat-sheet',
      title: 'One-Page Exam Revision Sheet',
      content:
        'Build a dense, scannable one-page revision cheat sheet for {{TOPIC}} ({{SUBJECT}}, {{GRADE_LEVEL}} / {{CURRICULUM_OR_BOARD}}). Use bullet points and tables to cover: core definitions, must-know formulas/rules, 2 fully worked exam-style examples, top 3 exam traps to avoid, and 5 rapid-fire self-test questions with answers.',
      categoryId: 'teaching',
      tags: ['revision', 'exam-prep', 'summary'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 11,
      updatedAt: now - 3600000 * 9,
    },
    {
      id: 'tutor-memory-mnemonics',
      title: 'Memory Tricks & Real-Life Examples',
      content:
        'Create 2 catchy mnemonics (acronym, rhyme, or visual story) and 3 concrete real-world examples connected to {{STUDENT_INTERESTS}} to help a {{GRADE_LEVEL}} student permanently remember {{TOPIC}} ({{SUBJECT}}). Keep each explanation punchy and memorable.',
      categoryId: 'teaching',
      tags: ['mnemonics', 'memory', 'engagement'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 10,
      updatedAt: now - 3600000 * 10,
    },
    {
      id: 'tutor-mistake-diagnoser',
      title: 'Mistake & Misconception Diagnoser',
      content:
        'A {{GRADE_LEVEL}} student solved {{PROBLEM_STATEMENT}} ({{SUBJECT}}) and got {{STUDENT_WRONG_ANSWER}}. Identify the exact underlying misconception causing this error, explain how to correct their mental model in 3 sentences, and give 1 targeted micro-question to fix that specific habit.',
      categoryId: 'teaching',
      tags: ['diagnostics', 'errors', 'tutoring'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 9,
      updatedAt: now - 3600000 * 11,
    },
    {
      id: 'tutor-socratic-hints',
      title: 'Socratic Hint Generator (No Spoilers)',
      content:
        'A {{GRADE_LEVEL}} student is stuck on {{PROBLEM_STATEMENT}} ({{SUBJECT}}) at this point: {{WHERE_THEY_ARE_STUCK}}. Do NOT solve the problem. Give 3 progressive Socratic hints (from a gentle nudge to a direct scaffolded question) that guide them to figure out the next step themselves.',
      categoryId: 'teaching',
      tags: ['socratic', 'hints', '1-on-1'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 8,
      updatedAt: now - 3600000 * 12,
    },
    {
      id: 'tutor-past-paper-builder',
      title: 'Past-Paper Style Question Builder',
      content:
        'Write {{NUM_QUESTIONS}} authentic exam-style questions on {{TOPIC}} ({{SUBJECT}}) matching the exact command words, difficulty, and mark weightage of {{CURRICULUM_OR_BOARD}} ({{GRADE_LEVEL}}). Include a strict examiner-style marking scheme showing what earns every mark.',
      categoryId: 'teaching',
      tags: ['exam-prep', 'past-papers', 'assessment'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 7,
      updatedAt: now - 3600000 * 13,
    },
    {
      id: 'tutor-visual-diagram',
      title: 'Visual Concept Diagram & Flowchart',
      content:
        'Create a clean text-based visual diagram (flowchart, comparison table, or ASCII concept map) illustrating {{TOPIC}} ({{SUBJECT}}) for a {{GRADE_LEVEL}} student. Label every arrow/relationship clearly and add a 3-bullet "how to read this diagram" summary underneath.',
      categoryId: 'teaching',
      tags: ['visual', 'diagram', 'explanation'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 6,
      updatedAt: now - 3600000 * 14,
    },
    {
      id: 'tutor-session-warmup',
      title: '5-Minute Session Warm-Up & Recap',
      content:
        "Design a 5-minute active recall warm-up for a {{GRADE_LEVEL}} student in {{SUBJECT}} reviewing {{PREVIOUS_TOPIC}} before introducing {{NEW_TOPIC}}. Include 3 rapid retrieval questions and a 2-sentence bridge connecting the old concept to today's topic.",
      categoryId: 'teaching',
      tags: ['warm-up', 'retrieval', 'lesson-plan'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 5,
      updatedAt: now - 3600000 * 15,
    },
    {
      id: 'tutor-session-wrap-up',
      title: 'End-of-Session Summary & Homework Brief',
      content:
        'Turn these raw tutoring session notes ({{SESSION_NOTES}}) for {{STUDENT_NAME}} ({{GRADE_LEVEL}}, {{SUBJECT}}) into a clean post-session recap: (1) 3 key takeaways learned today, (2) 1 confidence win, and (3) a clear, manageable homework checklist for next class.',
      categoryId: 'teaching',
      tags: ['summary', 'wrap-up', 'homework'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 4,
      updatedAt: now - 3600000 * 16,
    },
    {
      id: 'tutor-vocabulary-decoder',
      title: 'Vocabulary & Command-Word Decoder',
      content:
        'Break down the essential terminology and exam command words for {{TOPIC}} ({{SUBJECT}}, {{GRADE_LEVEL}}). For each of the top 8 terms, provide: a student-friendly definition, an everyday example, and a common non-example or word students confuse it with.',
      categoryId: 'teaching',
      tags: ['vocabulary', 'literacy', 'exam-prep'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 3,
      updatedAt: now - 3600000 * 17,
    },
    {
      id: 'tutor-compare-contrast',
      title: 'Compare & Contrast Concept Matrix',
      content:
        'Create a structured side-by-side comparison table contrasting {{CONCEPT_A}} vs. {{CONCEPT_B}} ({{SUBJECT}}, {{GRADE_LEVEL}}). Compare them across definition, key mechanism/rules, when to use each, and a classic exam question testing the difference between them.',
      categoryId: 'teaching',
      tags: ['comparison', 'clarity', 'revision'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 2,
      updatedAt: now - 3600000 * 18,
    },
    {
      id: 'tutor-interactive-roleplay',
      title: 'Interactive Roleplay / Scenario Drill',
      content:
        'Design a short 5-minute interactive scenario or roleplay for a {{GRADE_LEVEL}} student to apply {{TOPIC}} ({{SUBJECT}}) in a realistic situation. Set the scene in 3 sentences, present 3 sequential decision points/questions, and provide feedback paths for likely student responses.',
      categoryId: 'teaching',
      tags: ['engagement', 'application', 'active-learning'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 86400000 * 1,
      updatedAt: now - 3600000 * 19,
    },
    {
      id: 'tutor-study-roadmap',
      title: 'Multi-Week Study & Revision Roadmap',
      content:
        'Build a realistic {{NUM_WEEKS}}-week study and revision schedule for a {{GRADE_LEVEL}} student preparing for {{EXAM_OR_GOAL}} in {{SUBJECT}}, covering {{TOPICS_LIST}} at {{HOURS_PER_WEEK}} hours/week. Balance new learning, spaced repetition, and timed past-paper practice in a clean weekly table.',
      categoryId: 'teaching',
      tags: ['planning', 'schedule', 'exam-prep'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 3600000 * 20,
      updatedAt: now - 3600000 * 20,
    },
    {
      id: 'visual-labeled-diagram',
      title: 'Labeled Educational Diagram',
      content:
        'Create a clean, textbook-style educational diagram illustrating {{TOPIC}} ({{SUBJECT}}) for a {{GRADE_LEVEL}} student. Use a bright white background, crisp flat vector lines, distinct color-coded parts, clear leader lines with bold legible labels, and zero decorative clutter.',
      categoryId: 'visual',
      tags: ['visual', 'diagram', 'illustration'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 3600000 * 21,
      updatedAt: now - 3600000 * 21,
    },
    {
      id: 'visual-metaphor-analogy',
      title: 'Visual Metaphor & Analogy Scene',
      content:
        'Illustrate a split-screen visual metaphor comparing {{TOPIC}} ({{SUBJECT}}) on the right with {{EVERYDAY_ANALOGY}} on the left for a {{GRADE_LEVEL}} student. Use warm, friendly storybook-style vector art with matching color cues and short callout banners showing how each part corresponds.',
      categoryId: 'visual',
      tags: ['visual', 'analogy', 'engagement'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 3600000 * 22,
      updatedAt: now - 3600000 * 22,
    },
    {
      id: 'visual-process-strip',
      title: 'Step-by-Step Visual Process Strip',
      content:
        'Design a 4-panel horizontal comic-strip infographic showing the sequential stages of {{TOPIC}} ({{SUBJECT}}) for a {{GRADE_LEVEL}} level. Number each panel 1 to 4, use clear directional arrows between stages, consistent icons, and a bold 5-word caption under each panel.',
      categoryId: 'visual',
      tags: ['visual', 'process', 'sequence'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 3600000 * 23,
      updatedAt: now - 3600000 * 23,
    },
    {
      id: 'visual-comparison-card',
      title: 'Side-by-Side Visual Comparison Card',
      content:
        'Generate a high-contrast side-by-side educational infographic contrasting {{CONCEPT_A}} vs. {{CONCEPT_B}} ({{SUBJECT}}, {{GRADE_LEVEL}}). Use a two-column layout with distinct header colors, simple visual icons illustrating the core structural difference, and 3 concise visual callouts on each side.',
      categoryId: 'visual',
      tags: ['visual', 'comparison', 'clarity'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 3600000 * 24,
      updatedAt: now - 3600000 * 24,
    },
    {
      id: 'visual-timeline-poster',
      title: 'Historical / Conceptual Timeline Poster',
      content:
        'Create a clean, vertical classroom poster timeline illustrating the key milestones of {{TOPIC}} ({{SUBJECT}}, {{GRADE_LEVEL}}). Feature a central connected pathway with {{NUM_STAGES}} milestone nodes, simple flat icons at each node, bold date/stage headers, and 1-line visual summaries.',
      categoryId: 'visual',
      tags: ['visual', 'timeline', 'revision'],
      isPinned: false,
      copyCount: 0,
      createdAt: now - 3600000 * 25,
      updatedAt: now - 3600000 * 25,
    },
  ];
}

let dbPromise: Promise<IDBDatabase> | null = null;
let useLocalStorageFallback = false;

function openDatabase(): Promise<IDBDatabase> {
  if (useLocalStorageFallback || typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_PROMPTS)) {
          db.createObjectStore(STORE_PROMPTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_CATEGORIES)) {
          db.createObjectStore(STORE_CATEGORIES, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: 'key' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        useLocalStorageFallback = true;
        reject(request.error ?? new Error('Failed to open IndexedDB'));
      };
    } catch (err) {
      useLocalStorageFallback = true;
      reject(err);
    }
  });

  return dbPromise;
}

function readLs<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLs<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in fallback
  }
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T>(storeName: string, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGetMeta(key: string): Promise<unknown> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readonly');
    const req = tx.objectStore(STORE_META).get(key);
    req.onsuccess = () => resolve(req.result?.value);
    req.onerror = () => reject(req.error);
  });
}

export async function initializeVault(): Promise<{
  prompts: PromptItem[];
  categories: Category[];
}> {
  try {
    const seedVersion = await idbGetMeta('seedVersion');
    let categories = await idbGetAll<Category>(STORE_CATEGORIES);
    let prompts = await idbGetAll<PromptItem>(STORE_PROMPTS);

    if (seedVersion !== CURRENT_SEED_VERSION) {
      categories = DEFAULT_CATEGORIES;
      prompts = createStarterPrompts();
      await replaceAllVaultData(prompts, categories);
    }

    return { prompts, categories };
  } catch {
    useLocalStorageFallback = true;
    const seedVersion = readLs<number>(LS_SEED_VERSION_KEY, 0);
    let categories = readLs<Category[]>(LS_CATEGORIES_KEY, []);
    let prompts = readLs<PromptItem[]>(LS_PROMPTS_KEY, []);

    if (seedVersion !== CURRENT_SEED_VERSION) {
      categories = DEFAULT_CATEGORIES;
      prompts = createStarterPrompts();
      writeLs(LS_CATEGORIES_KEY, categories);
      writeLs(LS_PROMPTS_KEY, prompts);
      writeLs(LS_SEEDED_KEY, true);
      writeLs(LS_SEED_VERSION_KEY, CURRENT_SEED_VERSION);
    }

    return { prompts, categories };
  }
}

export async function savePrompt(prompt: PromptItem): Promise<void> {
  if (useLocalStorageFallback) {
    const list = readLs<PromptItem[]>(LS_PROMPTS_KEY, []);
    const idx = list.findIndex((p) => p.id === prompt.id);
    if (idx >= 0) list[idx] = prompt;
    else list.push(prompt);
    writeLs(LS_PROMPTS_KEY, list);
    return;
  }

  try {
    await idbPut(STORE_PROMPTS, prompt);
  } catch {
    useLocalStorageFallback = true;
    await savePrompt(prompt);
  }
}

export async function deletePromptById(id: string): Promise<void> {
  if (useLocalStorageFallback) {
    const list = readLs<PromptItem[]>(LS_PROMPTS_KEY, []);
    writeLs(
      LS_PROMPTS_KEY,
      list.filter((p) => p.id !== id)
    );
    return;
  }

  try {
    await idbDelete(STORE_PROMPTS, id);
  } catch {
    useLocalStorageFallback = true;
    await deletePromptById(id);
  }
}

export async function saveCategory(category: Category): Promise<void> {
  if (useLocalStorageFallback) {
    const list = readLs<Category[]>(LS_CATEGORIES_KEY, DEFAULT_CATEGORIES);
    const idx = list.findIndex((c) => c.id === category.id);
    if (idx >= 0) list[idx] = category;
    else list.push(category);
    writeLs(LS_CATEGORIES_KEY, list);
    return;
  }

  try {
    await idbPut(STORE_CATEGORIES, category);
  } catch {
    useLocalStorageFallback = true;
    await saveCategory(category);
  }
}

export async function replaceAllVaultData(
  prompts: PromptItem[],
  categories: Category[]
): Promise<void> {
  if (useLocalStorageFallback) {
    writeLs(LS_PROMPTS_KEY, prompts);
    writeLs(LS_CATEGORIES_KEY, categories);
    writeLs(LS_SEEDED_KEY, true);
    writeLs(LS_SEED_VERSION_KEY, CURRENT_SEED_VERSION);
    return;
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(
        [STORE_PROMPTS, STORE_CATEGORIES, STORE_META],
        'readwrite'
      );
      const pStore = tx.objectStore(STORE_PROMPTS);
      const cStore = tx.objectStore(STORE_CATEGORIES);
      const mStore = tx.objectStore(STORE_META);
      pStore.clear();
      cStore.clear();
      for (const c of categories) cStore.put(c);
      for (const p of prompts) pStore.put(p);
      mStore.put({ key: 'seeded', value: true });
      mStore.put({ key: 'seedVersion', value: CURRENT_SEED_VERSION });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    useLocalStorageFallback = true;
    await replaceAllVaultData(prompts, categories);
  }
}

export function buildBackupPayload(
  prompts: PromptItem[],
  categories: Category[]
): BackupPayload {
  return {
    version: 1,
    exportedAt: Date.now(),
    app: 'PromptVault',
    categories,
    prompts,
  };
}

export function parseBackupPayload(rawJson: string): BackupPayload {
  const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
  if (!parsed || !Array.isArray(parsed.prompts)) {
    throw new Error('Invalid PromptVault backup file: missing prompts array.');
  }

  const validPrompts: PromptItem[] = parsed.prompts
    .filter(
      (p): p is PromptItem =>
        Boolean(p && typeof p.id === 'string' && typeof p.title === 'string' && typeof p.content === 'string')
    )
    .map((p) => ({
      id: p.id,
      title: p.title,
      content: p.content,
      categoryId: typeof p.categoryId === 'string' ? p.categoryId : 'teaching',
      tags: Array.isArray(p.tags) ? p.tags.filter((t): t is string => typeof t === 'string') : [],
      isPinned: Boolean(p.isPinned),
      copyCount: typeof p.copyCount === 'number' && p.copyCount >= 0 ? p.copyCount : 0,
      createdAt: typeof p.createdAt === 'number' ? p.createdAt : Date.now(),
      updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : Date.now(),
    }));

  const validCategories: Category[] = Array.isArray(parsed.categories)
    ? parsed.categories.filter(
        (c): c is Category =>
          Boolean(c && typeof c.id === 'string' && typeof c.name === 'string' && typeof c.color === 'string')
      )
    : DEFAULT_CATEGORIES;

  return {
    version: typeof parsed.version === 'number' ? parsed.version : 1,
    exportedAt: typeof parsed.exportedAt === 'number' ? parsed.exportedAt : Date.now(),
    app: 'PromptVault',
    categories: validCategories.length > 0 ? validCategories : DEFAULT_CATEGORIES,
    prompts: validPrompts,
  };
}
