// Pure chapter engine. Takes a save and content data, returns a new save and a view.
// Node types: scene, speaker, choice, task, reflection, reward, end.

import {
  CHAPTER_XP,
  FULL_STEP_XP,
  ENDING_XP,
  REFLECTION_XP,
  evaluateMomentum,
  levelForXp,
  levelTitle,
  xpProgress,
  isChapterOpen,
  isReflectionValid
} from './rules.js';

const clone = (value) => JSON.parse(JSON.stringify(value));
const now = () => new Date().toISOString();

function context(save, st) {
  return {
    flags: st.flags || {},
    notes: st.notes || [],
    name: ((save.player && save.player.name) || '').trim()
  };
}

function condMatches(cond, ctx) {
  if (!cond) return true;
  if (Array.isArray(cond.anyOf)) return cond.anyOf.some((c) => condMatches(c, ctx));
  if (Object.prototype.hasOwnProperty.call(cond, 'flag')) {
    return ctx.flags[cond.flag] === cond.equals;
  }
  if (Object.prototype.hasOwnProperty.call(cond, 'hasNote')) {
    return ctx.notes.includes(cond.hasNote);
  }
  if (Object.prototype.hasOwnProperty.call(cond, 'playerName')) {
    return cond.playerName ? !!ctx.name : !ctx.name;
  }
  return true;
}

function evalLine(line, ctx) {
  if (line == null) return null;
  let text;
  let cond = null;
  if (typeof line === 'string') {
    text = line;
  } else if (typeof line === 'object') {
    text = line.text;
    cond = line.when || null;
  } else {
    return null;
  }
  if (typeof text !== 'string') return null;
  if (cond && !condMatches(cond, ctx)) return null;
  if (text.includes('{name}')) {
    if (!ctx.name) return null;
    text = text.split('{name}').join(ctx.name);
  }
  return text;
}

function evalLines(lines, ctx) {
  return (lines || [])
    .map((line) => evalLine(line, ctx))
    .filter((text) => typeof text === 'string' && text.length > 0);
}

function findNote(story, noteId) {
  if (!noteId) return null;
  return (story.notes || []).find((n) => n.id === noteId) || null;
}

export function countDone(st) {
  return Object.values(st.chapters || {}).filter((c) => c && c.status === 'done').length;
}

// Creates the story state on first use. Tolerates old saves with missing chapters/flags/notes.
export function ensureStory(save, story, nowIso = now()) {
  if (!save.stories || typeof save.stories !== 'object') save.stories = {};
  let st = save.stories[story.id];
  if (!st) {
    st = {
      goal: story.goalId || 'procrastination',
      startedAt: nowIso,
      completedAt: null,
      contentVersion: story.contentVersion || 1,
      currentChapter: 1,
      currentNode: 0,
      flags: {},
      chapters: {},
      notes: []
    };
    const list = story.chapters || [];
    const first = list.length ? list[0].number : 1;
    for (const c of list) {
      st.chapters[String(c.number)] = c.number === first
        ? { status: 'available', path: null, nodeIndex: 0 }
        : { status: 'locked' };
    }
    save.stories[story.id] = st;
  }
  for (const c of story.chapters || []) {
    if (!st.chapters[String(c.number)]) st.chapters[String(c.number)] = { status: 'locked' };
  }
  if (!st.flags) st.flags = {};
  if (!Array.isArray(st.notes)) st.notes = [];
  if (typeof st.currentChapter !== 'number') st.currentChapter = 1;
  if (typeof st.currentNode !== 'number') st.currentNode = 0;
  return st;
}

function chapterNumberList(story) {
  return (story.chapters || []).map((c) => c.number);
}

// Called when a chapter's nodes have all been passed.
function finishFlow(save, story, st, ch, chapterNumber, chapter) {
  ch.flowComplete = true;
  ch.nodeIndex = 0;
  const numbers = chapterNumberList(story);
  const nextNumber = numbers.find((n) => n > chapterNumber);
  const nextState = nextNumber ? st.chapters[String(nextNumber)] : null;
  if (nextState && nextState.status === 'available') {
    st.currentChapter = nextNumber;
    st.currentNode = typeof nextState.nodeIndex === 'number' ? nextState.nodeIndex : 0;
  } else {
    st.currentChapter = chapterNumber;
    st.currentNode = 0;
  }
  return {
    save,
    view: {
      kind: 'chapterComplete',
      chapterNumber,
      chapterTitle: chapter.title,
      storyComplete: countDone(st) === (story.chapters || []).length,
      nextChapter: nextNumber && nextState && nextState.status === 'available' ? nextNumber : null
    }
  };
}

function buildView(save, story, chapter, tasks, chapterNumber, ctx) {
  const st = save.stories[story.id];
  const ch = st.chapters[String(chapterNumber)];
  const nodes = chapter.nodes || [];
  let idx = ch.nodeIndex || 0;
  let guard = 0;

  while (guard < nodes.length + 3) {
    guard += 1;
    if (idx >= nodes.length) {
      return finishFlow(save, story, st, ch, chapterNumber, chapter);
    }
    const node = nodes[idx];

    // A done chapter that sits on its task node goes back to the reward.
    if (node.type === 'task' && ch.status === 'done') {
      const rewardIdx = nodes.findIndex((n, i) => i > idx && n.type === 'reward');
      if (rewardIdx >= 0) {
        ch.nodeIndex = rewardIdx;
        st.currentNode = rewardIdx;
        idx = rewardIdx;
        continue;
      }
    }

    if (node.type === 'scene' || node.type === 'speaker') {
      const lines = evalLines(node.lines, ctx);
      if (lines.length === 0) {
        idx += 1;
        ch.nodeIndex = idx;
        st.currentNode = idx;
        continue;
      }
      const speaker = node.type === 'speaker' ? node.speaker || null : null;
      ch.nodeIndex = idx;
      st.currentNode = idx;
      return {
        kind: 'scene',
        chapterNumber,
        chapterTitle: chapter.title,
        blocks: lines.map((text) => ({ speaker, text })),
        cta: 'Continue'
      };
    }

    if (node.type === 'choice') {
      ch.nodeIndex = idx;
      st.currentNode = idx;
      const options = (node.options || []).map((o) => ({ id: o.id, label: o.label, flag: o.flag || null }));
      const answered = options.find((o) => o.flag && ctx.flags[o.flag.name] === o.flag.value);
      if (answered) {
        const source = (node.options || []).find((o) => o.id === answered.id);
        return {
          kind: 'choice',
          chapterNumber,
          speaker: node.speaker || null,
          prompt: node.prompt,
          options: options.map((o) => ({ id: o.id, label: o.label })),
          reply: { chosen: answered.label, lines: evalLines(source ? source.reply : [], ctx) }
        };
      }
      return {
        kind: 'choice',
        chapterNumber,
        speaker: node.speaker || null,
        prompt: node.prompt,
        options: options.map((o) => ({ id: o.id, label: o.label })),
        reply: null
      };
    }

    if (node.type === 'task') {
      ch.nodeIndex = idx;
      st.currentNode = idx;
      const task = tasks ? tasks[node.taskId] : null;
      if (!task) {
        return { kind: 'error', title: 'This page could not be opened.', message: 'The task for this chapter is missing.' };
      }
      return {
        kind: 'task',
        chapterNumber,
        taskId: node.taskId,
        task,
        done: ch.status === 'done',
        path: ch.path || null,
        defaultPath: save.player && save.player.pace === 'full' ? 'full' : 'quick',
        canUpgrade: ch.status === 'done' && ch.path === 'quick' && !ch.fullBonusGranted
      };
    }

    if (node.type === 'reflection') {
      ch.nodeIndex = idx;
      st.currentNode = idx;
      const prompts = node.prompts || [];
      const answers = {};
      prompts.forEach((_, i) => {
        const key = 'a' + (i + 1);
        answers[key] = (ch.reflection && ch.reflection[key]) || '';
      });
      return {
        kind: 'reflection',
        chapterNumber,
        prompts,
        hint: node.hint || 'One real sentence is enough.',
        xp: typeof node.xp === 'number' ? node.xp : REFLECTION_XP,
        answers,
        saved: !!(ch.reflection && ch.reflection.savedAt)
      };
    }

    if (node.type === 'reward') {
      ch.nodeIndex = idx;
      st.currentNode = idx;
      const note = findNote(story, node.note);
      const levelUp = (typeof ch.levelAfter === 'number' && typeof ch.levelBefore === 'number' && ch.levelAfter > ch.levelBefore)
        ? { level: ch.levelAfter, title: levelTitle(ch.levelAfter) }
        : null;
      return {
        kind: 'reward',
        chapterNumber,
        chapterTitle: chapter.title,
        note: note ? { id: note.id, chapter: note.chapter, text: note.text } : null,
        xpGained: ch.xpAwarded || 0,
        levelUp,
        lines: evalLines(node.lines, ctx),
        notices: ch.notices || [],
        chaptersDone: countDone(st),
        totalChapters: (story.chapters || []).length
      };
    }

    if (node.type === 'end') {
      ch.nodeIndex = idx;
      st.currentNode = idx;
      if (node.title) {
        ch.flowComplete = true;
        if (save.meta) save.meta.endingSeen = true;
        const progress = xpProgress(save.xp);
        return {
          kind: 'end',
          title: node.title,
          lines: evalLines(node.lines, ctx),
          chaptersDone: countDone(st),
          totalChapters: (story.chapters || []).length,
          xp: save.xp,
          level: progress.level,
          levelTitle: progress.title,
          momentum: save.momentum.count,
          best: save.momentum.best
        };
      }
      return finishFlow(save, story, st, ch, chapterNumber, chapter);
    }

    return { kind: 'error', title: 'This page could not be opened.', message: 'This chapter has an unknown step.' };
  }

  return { kind: 'error', title: 'This page could not be opened.', message: 'This chapter could not be read.' };
}

export function view(saveIn, story, chapter, tasks, chapterNumber, today, nowIso = now()) {
  const save = clone(saveIn);
  const st = ensureStory(save, story, nowIso);
  const ch = st.chapters[String(chapterNumber)];
  if (!ch) {
    return {
      save,
      view: { kind: 'error', title: 'This page could not be opened.', message: 'Chapter ' + chapterNumber + ' is not in this story.' }
    };
  }
  return { save, view: buildView(save, story, chapter, tasks, chapterNumber, context(save, st)) };
}

export function startChapter(saveIn, story, chapter, tasks, chapterNumber, today, nowIso = now()) {
  const save = clone(saveIn);
  const st = ensureStory(save, story, nowIso);
  const ch = st.chapters[String(chapterNumber)];
  if (!ch || ch.status === 'locked' || (ch.status === 'available' && !isChapterOpen(st.chapters, chapterNumber, today))) {
    return {
      save,
      view: {
        kind: 'blocked',
        chapterNumber,
        opensTomorrow: !!ch && ch.status === 'available' && !isChapterOpen(st.chapters, chapterNumber, today)
      }
    };
  }
  st.currentChapter = chapterNumber;
  if (typeof ch.nodeIndex !== 'number' || ch.nodeIndex < 0) ch.nodeIndex = 0;
  st.currentNode = ch.nodeIndex;
  return buildResult(save, story, chapter, tasks, chapterNumber, st);
}

function buildResult(save, story, chapter, tasks, chapterNumber, st) {
  return { save, view: buildView(save, story, chapter, tasks, chapterNumber, context(save, st)) };
}

export function advance(saveIn, story, chapter, tasks, chapterNumber, today, nowIso = now()) {
  const save = clone(saveIn);
  const st = ensureStory(save, story, nowIso);
  const ch = st.chapters[String(chapterNumber)];
  if (!ch) return buildResult(save, story, chapter, tasks, chapterNumber, st);
  const nodes = chapter.nodes || [];
  const current = nodes[ch.nodeIndex || 0];
  // Never skip an unfinished task with Continue.
  if (current && current.type === 'task' && ch.status !== 'done') {
    return buildResult(save, story, chapter, tasks, chapterNumber, st);
  }
  const nextIdx = (ch.nodeIndex || 0) + 1;
  if (nextIdx >= nodes.length) {
    return finishFlow(save, story, st, ch, chapterNumber, chapter);
  }
  ch.nodeIndex = nextIdx;
  st.currentChapter = chapterNumber;
  st.currentNode = nextIdx;
  return buildResult(save, story, chapter, tasks, chapterNumber, st);
}

export function choose(saveIn, story, chapter, chapterNumber, optionId, nowIso = now()) {
  const save = clone(saveIn);
  const st = ensureStory(save, story, nowIso);
  const ch = st.chapters[String(chapterNumber)];
  if (!ch) return { save, view: { kind: 'error', title: 'This page could not be opened.' } };
  const nodes = chapter.nodes || [];
  const node = nodes[ch.nodeIndex || 0];
  if (!node || node.type !== 'choice') {
    return { save, view: buildView(save, story, chapter, {}, chapterNumber, context(save, st)) };
  }
  const option = (node.options || []).find((o) => o.id === optionId);
  if (!option) {
    return { save, view: buildView(save, story, chapter, {}, chapterNumber, context(save, st)) };
  }
  if (option.flag && ch.status !== 'done') {
    st.flags[option.flag.name] = option.flag.value;
  }
  if (option.flag) {
    return { save, view: buildView(save, story, chapter, {}, chapterNumber, context(save, st)) };
  }
  // Options without a flag show a one-time reply without saving state.
  return {
    save,
    view: {
      kind: 'choice',
      chapterNumber,
      speaker: node.speaker || null,
      prompt: node.prompt,
      options: (node.options || []).map((o) => ({ id: o.id, label: o.label })),
      reply: { chosen: option.label, lines: evalLines(option.reply, context(save, st)) }
    }
  };
}

export function completeTask(saveIn, story, chapter, tasks, chapterNumber, path, today, nowIso = now()) {
  const save = clone(saveIn);
  const st = ensureStory(save, story, nowIso);
  const ch = st.chapters[String(chapterNumber)];
  const taskPath = path === 'full' ? 'full' : 'quick';
  if (!ch || ch.status === 'locked') {
    return buildResult(save, story, chapter, tasks, chapterNumber, st);
  }

  if (ch.status === 'done') {
    // Full step after a quick step: +10 XP once.
    if (ch.path === 'quick' && taskPath === 'full' && !ch.fullBonusGranted) {
      ch.fullBonusGranted = true;
      ch.path = 'full';
      const before = levelForXp(save.xp);
      save.xp += FULL_STEP_XP;
      ch.xpAwarded = (ch.xpAwarded || 0) + FULL_STEP_XP;
      const after = levelForXp(save.xp);
      for (let l = before + 1; l <= after; l += 1) {
        if (!save.meta.levelsSeen.includes(l)) save.meta.levelsSeen.push(l);
      }
      return {
        save,
        view: {
          kind: 'taskUpgrade',
          xpGained: FULL_STEP_XP,
          levelUp: after > before ? { level: after, title: levelTitle(after) } : null
        }
      };
    }
    // Idempotent: already done, return the current view without granting again.
    return buildResult(save, story, chapter, tasks, chapterNumber, st);
  }

  if (ch.status === 'available' && !isChapterOpen(st.chapters, chapterNumber, today)) {
    return { save, view: { kind: 'blocked', chapterNumber, opensTomorrow: true } };
  }

  const nodes = chapter.nodes || [];
  const rewardIdx = nodes.findIndex((n) => n.type === 'reward');
  const rewardNode = rewardIdx >= 0 ? nodes[rewardIdx] : null;
  const numbers = chapterNumberList(story);
  const lastNumber = numbers[numbers.length - 1];
  const isFinal = chapterNumber === lastNumber;

  ch.status = 'done';
  ch.path = taskPath;
  ch.taskDoneAt = nowIso;
  ch.completedAt = nowIso;
  ch.completedDate = today;
  ch.nodeIndex = rewardIdx >= 0 ? rewardIdx : nodes.length;
  st.currentChapter = chapterNumber;
  st.currentNode = ch.nodeIndex;

  const levelBefore = levelForXp(save.xp);
  let gained = CHAPTER_XP + (taskPath === 'full' ? FULL_STEP_XP : 0);
  const notices = [];

  if (isFinal && !st.completedAt) {
    gained += ENDING_XP;
    st.completedAt = nowIso;
  }

  const moment = evaluateMomentum(save.momentum, today);
  save.momentum = moment.momentum;
  for (const ev of moment.xpEvents) gained += ev.xp;
  notices.push(...moment.notices);

  save.xp += gained;
  ch.xpAwarded = gained;
  ch.levelBefore = levelBefore;
  const levelAfter = levelForXp(save.xp);
  ch.levelAfter = levelAfter;
  for (let l = levelBefore + 1; l <= levelAfter; l += 1) {
    if (!save.meta.levelsSeen.includes(l)) save.meta.levelsSeen.push(l);
  }

  if (rewardNode && rewardNode.note && !st.notes.includes(rewardNode.note)) {
    st.notes.push(rewardNode.note);
  }

  // Unlock the next chapter (available, but opens at next local midnight).
  const nextNumber = numbers.find((n) => n > chapterNumber);
  if (nextNumber) {
    const nextState = st.chapters[String(nextNumber)];
    if (nextState && nextState.status === 'locked') {
      nextState.status = 'available';
      nextState.nodeIndex = 0;
    }
  }

  ch.notices = notices;
  return buildResult(save, story, chapter, tasks, chapterNumber, st);
}

export function saveReflection(saveIn, story, chapter, chapterNumber, answers, today, nowIso = now()) {
  const save = clone(saveIn);
  const st = ensureStory(save, story, nowIso);
  const ch = st.chapters[String(chapterNumber)];
  if (!ch) return { save, view: { kind: 'error', title: 'This page could not be opened.' }, saved: false };
  const nodes = chapter.nodes || [];
  const node = nodes[ch.nodeIndex || 0];
  if (!node || node.type !== 'reflection') {
    return { save, view: buildView(save, story, chapter, {}, chapterNumber, context(save, st)), saved: false };
  }
  const cleaned = {};
  (node.prompts || []).forEach((_, i) => {
    const key = 'a' + (i + 1);
    const value = answers ? answers[key] : '';
    cleaned[key] = typeof value === 'string' ? value.trim() : '';
  });
  if (!isReflectionValid(cleaned)) {
    return { save, view: buildView(save, story, chapter, {}, chapterNumber, context(save, st)), saved: false, invalid: true };
  }
  if (ch.reflection && ch.reflection.savedAt) {
    // Idempotent: never grant reflection XP twice.
    return { save, view: buildView(save, story, chapter, {}, chapterNumber, context(save, st)), saved: false, alreadySaved: true };
  }
  ch.reflection = Object.assign({}, cleaned, { savedAt: nowIso });
  const before = levelForXp(save.xp);
  save.xp += REFLECTION_XP;
  const after = levelForXp(save.xp);
  for (let l = before + 1; l <= after; l += 1) {
    if (!save.meta.levelsSeen.includes(l)) save.meta.levelsSeen.push(l);
  }
  return {
    save,
    view: buildView(save, story, chapter, {}, chapterNumber, context(save, st)),
    saved: true,
    xpGained: REFLECTION_XP,
    levelUp: after > before ? { level: after, title: levelTitle(after) } : null
  };
}

// Returns where the player should resume after reopening the app, or null for Today.
export function pendingLocation(save, story) {
  const st = save.stories && save.stories[story.id];
  if (!st) return null;
  const ch = st.chapters && st.chapters[String(st.currentChapter)];
  if (!ch) return null;
  const idx = typeof ch.nodeIndex === 'number' ? ch.nodeIndex : 0;
  if (ch.status === 'available' && idx > 0) return { chapter: st.currentChapter, nodeIndex: idx, status: 'available' };
  if (ch.status === 'done' && !ch.flowComplete) return { chapter: st.currentChapter, nodeIndex: idx, status: 'done' };
  return null;
}

// ---- Replay (read-only; never changes XP, flags or saved reflections) ----

export function replayView(save, story, chapter, chapterNumber, index) {
  const st = save.stories && save.stories[story.id];
  const ctx = { flags: (st && st.flags) || {}, notes: (st && st.notes) || [], name: ((save.player && save.player.name) || '').trim() };
  const nodes = chapter.nodes || [];
  let idx = Math.max(0, Number(index) || 0);
  let guard = 0;
  while (guard < nodes.length + 2 && idx < nodes.length) {
    guard += 1;
    const node = nodes[idx];
    if (node.type === 'scene' || node.type === 'speaker') {
      const lines = evalLines(node.lines, ctx);
      if (lines.length === 0) {
        idx += 1;
        continue;
      }
      const speaker = node.type === 'speaker' ? node.speaker || null : null;
      return {
        index: idx,
        view: {
          kind: 'scene',
          replay: true,
          chapterNumber,
          chapterTitle: chapter.title,
          blocks: lines.map((text) => ({ speaker, text })),
          cta: 'Continue'
        }
      };
    }
    if (node.type === 'choice') {
      return {
        index: idx,
        view: {
          kind: 'choice',
          replay: true,
          chapterNumber,
          speaker: node.speaker || null,
          prompt: node.prompt,
          options: (node.options || []).map((o) => ({ id: o.id, label: o.label })),
          reply: null
        }
      };
    }
    // Skip task, reflection, reward and end markers in replay.
    idx += 1;
  }
  return { index: nodes.length, view: { kind: 'replayEnd', replay: true, chapterTitle: chapter.title, chapterNumber } };
}

export function replayAdvance(save, story, chapter, chapterNumber, index) {
  return replayView(save, story, chapter, chapterNumber, (Number(index) || 0) + 1);
}

export function replayChoose(save, story, chapter, chapterNumber, index, optionId) {
  const st = save.stories && save.stories[story.id];
  const ctx = { flags: (st && st.flags) || {}, notes: (st && st.notes) || [], name: ((save.player && save.player.name) || '').trim() };
  const node = (chapter.nodes || [])[index];
  if (!node || node.type !== 'choice') return replayView(save, story, chapter, chapterNumber, index);
  const option = (node.options || []).find((o) => o.id === optionId);
  if (!option) return replayView(save, story, chapter, chapterNumber, index);
  return {
    index,
    view: {
      kind: 'choice',
      replay: true,
      chapterNumber,
      speaker: node.speaker || null,
      prompt: node.prompt,
      options: (node.options || []).map((o) => ({ id: o.id, label: o.label })),
      reply: { chosen: option.label, lines: evalLines(option.reply, ctx) }
    }
  };
}
