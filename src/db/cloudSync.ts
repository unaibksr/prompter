import { supabase } from '../lib/supabase';
import type { Category, CategoryColor, PromptItem } from '../types/prompt';

interface CloudCategoryRow {
  id: string;
  name: string;
  color: string;
  is_default: boolean;
}

interface CloudPromptRow {
  id: string;
  title: string;
  content: string;
  category_id: string;
  tags: string[] | null;
  is_pinned: boolean;
  copy_count: number;
  created_at: number | string;
  updated_at: number | string;
}

function toCategory(row: CloudCategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    color: row.color as CategoryColor,
    isDefault: row.is_default,
  };
}

function toCloudCategory(cat: Category): CloudCategoryRow {
  return {
    id: cat.id,
    name: cat.name,
    color: cat.color,
    is_default: Boolean(cat.isDefault),
  };
}

function toPrompt(row: CloudPromptRow): PromptItem {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    categoryId: row.category_id,
    tags: Array.isArray(row.tags) ? row.tags : [],
    isPinned: Boolean(row.is_pinned),
    copyCount: typeof row.copy_count === 'number' ? row.copy_count : 0,
    createdAt: Number(row.created_at) || Date.now(),
    updatedAt: Number(row.updated_at) || Date.now(),
  };
}

function toCloudPrompt(prompt: PromptItem): CloudPromptRow {
  return {
    id: prompt.id,
    title: prompt.title,
    content: prompt.content,
    category_id: prompt.categoryId,
    tags: prompt.tags,
    is_pinned: prompt.isPinned,
    copy_count: prompt.copyCount,
    created_at: prompt.createdAt,
    updated_at: prompt.updatedAt,
  };
}

export async function fetchCloudVault(): Promise<{
  prompts: PromptItem[];
  categories: Category[];
}> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const [catRes, promptRes] = await Promise.all([
    supabase
      .from('promptvault_categories')
      .select('id, name, color, is_default'),
    supabase
      .from('promptvault_prompts')
      .select(
        'id, title, content, category_id, tags, is_pinned, copy_count, created_at, updated_at'
      )
      .order('updated_at', { ascending: false }),
  ]);

  if (catRes.error) throw catRes.error;
  if (promptRes.error) throw promptRes.error;

  return {
    categories: (catRes.data as CloudCategoryRow[]).map(toCategory),
    prompts: (promptRes.data as CloudPromptRow[]).map(toPrompt),
  };
}

export async function upsertCloudPrompt(prompt: PromptItem): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('promptvault_prompts')
    .upsert(toCloudPrompt(prompt), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteCloudPrompt(promptId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('promptvault_prompts')
    .delete()
    .eq('id', promptId);
  if (error) throw error;
}

export async function upsertCloudCategory(category: Category): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('promptvault_categories')
    .upsert(toCloudCategory(category), { onConflict: 'id' });
  if (error) throw error;
}

export async function replaceCloudVault(
  prompts: PromptItem[],
  categories: Category[]
): Promise<void> {
  if (!supabase) return;

  const { error: delPromptsErr } = await supabase
    .from('promptvault_prompts')
    .delete()
    .neq('id', '');
  if (delPromptsErr) throw delPromptsErr;

  const { error: delCatsErr } = await supabase
    .from('promptvault_categories')
    .delete()
    .neq('id', '');
  if (delCatsErr) throw delCatsErr;

  if (categories.length > 0) {
    const { error: insCatsErr } = await supabase
      .from('promptvault_categories')
      .upsert(
        categories.map((c) => toCloudCategory(c)),
        { onConflict: 'id' }
      );
    if (insCatsErr) throw insCatsErr;
  }

  if (prompts.length > 0) {
    const { error: insPromptsErr } = await supabase
      .from('promptvault_prompts')
      .upsert(
        prompts.map((p) => toCloudPrompt(p)),
        { onConflict: 'id' }
      );
    if (insPromptsErr) throw insPromptsErr;
  }
}

export async function syncVaultWithCloud(
  localPrompts: PromptItem[],
  localCategories: Category[]
): Promise<{
  prompts: PromptItem[];
  categories: Category[];
  pushedCount: number;
  pulledCount: number;
}> {
  if (!supabase) {
    return {
      prompts: localPrompts,
      categories: localCategories,
      pushedCount: 0,
      pulledCount: 0,
    };
  }

  const remote = await fetchCloudVault();

  // Brand-new empty cloud database: seed it with local vault
  if (remote.prompts.length === 0 && remote.categories.length === 0) {
    if (localCategories.length > 0) {
      const { error: catErr } = await supabase
        .from('promptvault_categories')
        .upsert(
          localCategories.map((c) => toCloudCategory(c)),
          { onConflict: 'id' }
        );
      if (catErr) throw catErr;
    }
    if (localPrompts.length > 0) {
      const { error: promptErr } = await supabase
        .from('promptvault_prompts')
        .upsert(
          localPrompts.map((p) => toCloudPrompt(p)),
          { onConflict: 'id' }
        );
      if (promptErr) throw promptErr;
    }
    return {
      prompts: localPrompts,
      categories: localCategories,
      pushedCount: localPrompts.length,
      pulledCount: 0,
    };
  }

  // Merge categories (remote wins on conflict, push local-only categories)
  const catMap = new Map<string, Category>();
  for (const c of remote.categories) catMap.set(c.id, c);
  const categoriesToPush: Category[] = [];
  for (const c of localCategories) {
    if (!catMap.has(c.id)) {
      catMap.set(c.id, c);
      categoriesToPush.push(c);
    }
  }

  // Merge prompts (newest updatedAt wins)
  const remoteMap = new Map<string, PromptItem>();
  for (const p of remote.prompts) remoteMap.set(p.id, p);

  const localMap = new Map<string, PromptItem>();
  for (const p of localPrompts) localMap.set(p.id, p);

  const mergedMap = new Map<string, PromptItem>();
  const promptsToPush: PromptItem[] = [];
  let pulledCount = 0;

  for (const r of remote.prompts) {
    const l = localMap.get(r.id);
    if (!l) {
      mergedMap.set(r.id, r);
      pulledCount += 1;
    } else if (l.updatedAt > r.updatedAt) {
      mergedMap.set(l.id, l);
      promptsToPush.push(l);
    } else {
      mergedMap.set(r.id, r);
      if (r.updatedAt > l.updatedAt) pulledCount += 1;
    }
  }

  for (const l of localPrompts) {
    if (!remoteMap.has(l.id)) {
      mergedMap.set(l.id, l);
      promptsToPush.push(l);
    }
  }

  if (categoriesToPush.length > 0) {
    const { error } = await supabase
      .from('promptvault_categories')
      .upsert(
        categoriesToPush.map((c) => toCloudCategory(c)),
        { onConflict: 'id' }
      );
    if (error) throw error;
  }

  if (promptsToPush.length > 0) {
    const { error } = await supabase
      .from('promptvault_prompts')
      .upsert(
        promptsToPush.map((p) => toCloudPrompt(p)),
        { onConflict: 'id' }
      );
    if (error) throw error;
  }

  return {
    prompts: Array.from(mergedMap.values()),
    categories: Array.from(catMap.values()),
    pushedCount: promptsToPush.length,
    pulledCount,
  };
}
