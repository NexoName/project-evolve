#!/usr/bin/env node
// Validates all content JSON for Project Evolve. No dependencies.
// Exit code 0 = valid, 1 = errors.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
const errors = [];
const warnings = [];

const NODE_TYPES = new Set(['scene', 'speaker', 'choice', 'task', 'reflection', 'reward', 'end']);
const FORBIDDEN_IN_STORY = ['streak', 'quest', 'dungeon', 'legend', 'game over', 'discipline', 'lazy', 'should'];
const FORBIDDEN_RES = FORBIDDEN_IN_STORY.map((word) => new RegExp('\\b' + word.replace(/ /g, '\\s+') + '\\b', 'i'));
const EMOJI_RE = /\p{Extended_Pictographic}/u;

function fail(message) {
  errors.push(message);
}

function readJson(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    fail('Missing file: ' + relPath);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (err) {
    fail('Invalid JSON in ' + relPath + ': ' + err.message);
    return null;
  }
}

function checkText(where, text, { maxWords = 0 } = {}) {
  if (typeof text !== 'string' || text.trim().length === 0) {
    fail(where + ': text is empty');
    return;
  }
  if (/<[a-zA-Z/][^>]*>/.test(text)) fail(where + ': HTML tags are not allowed');
  if (EMOJI_RE.test(text)) fail(where + ': emoji is not allowed');
  if (/\s{2,}/.test(text)) warnings.push(where + ': double space');
  if (maxWords) {
    const words = text.trim().split(/\s+/).length;
    if (words > maxWords) fail(where + ': ' + words + ' words, max is ' + maxWords);
  }
}

function checkLineArray(where, lines) {
  if (!Array.isArray(lines)) {
    fail(where + ': lines must be an array');
    return;
  }
  lines.forEach((line, i) => {
    if (typeof line === 'string') {
      checkText(where + '[' + i + ']', line);
    } else if (line && typeof line === 'object') {
      checkText(where + '[' + i + '].text', line.text);
      const cond = line.when;
      if (!cond || typeof cond !== 'object') {
        fail(where + '[' + i + ']: conditional line needs a when object');
      } else {
        const valid = (typeof cond.flag === 'string' && typeof cond.equals === 'string' && Object.keys(cond).every((k) => k === 'flag' || k === 'equals'))
          || (typeof cond.playerName === 'boolean' && Object.keys(cond).length === 1)
          || (typeof cond.hasNote === 'string' && Object.keys(cond).length === 1)
          || Array.isArray(cond.anyOf);
        if (!valid) fail(where + '[' + i + ']: unsupported condition ' + JSON.stringify(cond));
      }
    } else {
      fail(where + '[' + i + ']: line must be a string or { text, when }');
    }
  });
}

function countWords(text) {
  const trimmed = String(text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function storyWordCount(chapter) {
  // Counts the text a player sees on a default path (first option each choice).
  // Conditional lines with a flag are echo lines; they are not counted in the base budget.
  let words = 0;
  const countLines = (where, lines) => {
    for (const line of lines || []) {
      if (typeof line === 'string') {
        words += countWords(line);
      } else if (line && typeof line === 'object') {
        const cond = line.when || {};
        if (Object.prototype.hasOwnProperty.call(cond, 'flag')) continue;
        if (Object.prototype.hasOwnProperty.call(cond, 'playerName') && cond.playerName === false) continue;
        words += countWords(line.text);
      }
    }
  };
  for (const node of chapter.nodes || []) {
    if (node.type === 'scene' || node.type === 'speaker' || node.type === 'reward' || node.type === 'end') {
      countLines(node.id + '.lines', node.lines);
    }
    if (node.type === 'choice') {
      words += countWords(node.prompt);
      const first = (node.options || [])[0];
      if (first) {
        words += countWords(first.label);
        countLines(node.id + '.reply', first.reply);
      }
    }
  }
  return words;
}

// ---- manifest ----
const manifest = readJson('content/manifest.json');
const storyIds = [];
if (manifest) {
  if (!manifest.defaultStory) fail('manifest: defaultStory is required');
  if (!Array.isArray(manifest.stories) || manifest.stories.length === 0) fail('manifest: stories array is required');
  for (const entry of manifest.stories || []) {
    for (const field of ['id', 'title', 'subtitle', 'path']) {
      if (!entry[field]) fail('manifest story: missing ' + field);
    }
    storyIds.push(entry.id);
  }
  if (!storyIds.includes(manifest.defaultStory)) fail('manifest: defaultStory is not in stories');
}

// ---- bonus tasks ----
const bonus = readJson('content/bonus-tasks.json');
if (bonus) {
  const ids = Object.keys(bonus);
  if (ids.length !== 10) fail('bonus-tasks: expected 10 tasks, found ' + ids.length);
  for (const id of ids) {
    const b = bonus[id];
    if (!b.title || !b.task) fail('bonus-tasks.' + id + ': title and task are required');
    if (!(b.minutes >= 1 && b.minutes <= 10)) fail('bonus-tasks.' + id + ': minutes out of range');
    checkText('bonus-tasks.' + id + '.title', b.title);
    checkText('bonus-tasks.' + id + '.task', b.task);
  }
}

// ---- stories ----
for (const entry of (manifest && manifest.stories) || []) {
  const story = readJson('content/' + entry.path);
  if (!story) continue;
  const dir = path.posix.dirname('content/' + entry.path);
  if (story.id !== entry.id) fail('story ' + entry.id + ': id mismatch');
  for (const field of ['title', 'subtitle', 'goalId', 'companion', 'chapters', 'notes']) {
    if (!story[field]) fail('story ' + entry.id + ': missing ' + field);
  }
  const notesById = new Map();
  for (const note of story.notes || []) {
    if (!note.id || !note.chapter || !note.text) fail('story ' + entry.id + ': note needs id, chapter, text');
    if (notesById.has(note.id)) fail('story ' + entry.id + ': duplicate note id ' + note.id);
    notesById.set(note.id, note);
    checkText('note ' + note.id, note.text);
  }
  if (story.chapters.length !== entry.chapters) fail('story ' + entry.id + ': chapter count mismatch with manifest');

  const allIds = new Set();
  const tasks = readJson(dir + '/tasks.json');
  const chapterNumbers = story.chapters.map((c) => c.number);
  for (let i = 0; i < chapterNumbers.length; i += 1) {
    if (i > 0 && chapterNumbers[i] <= chapterNumbers[i - 1]) fail('story ' + entry.id + ': chapter numbers must be ascending');
  }
  if (chapterNumbers[0] !== 1) fail('story ' + entry.id + ': first chapter must be 1');

  const usedTasks = new Set();
  const usedNotes = new Set();

  for (const meta of story.chapters) {
    for (const field of ['number', 'id', 'title', 'file', 'teaser', 'xp']) {
      if (meta[field] === undefined || meta[field] === '') fail('story ' + entry.id + ' chapter ' + meta.number + ': missing ' + field);
    }
    const chapter = readJson(dir + '/' + meta.file);
    if (!chapter) continue;
    if (chapter.chapter !== meta.number) fail('chapter ' + meta.number + ': chapter number mismatch');
    if (chapter.storyId !== story.id) fail('chapter ' + meta.number + ': storyId mismatch');
    if (chapter.title !== meta.title) fail('chapter ' + meta.number + ': title mismatch with story.json');
    if (!Array.isArray(chapter.nodes) || chapter.nodes.length < 5) fail('chapter ' + meta.number + ': needs at least 5 nodes');

    let choiceCount = 0;
    let taskCount = 0;
    let reflectionCount = 0;
    let rewardCount = 0;
    let endNode = null;

    for (const node of chapter.nodes || []) {
      const where = 'chapter ' + meta.number + ' node ' + (node.id || '?');
      if (!node.id) fail(where + ': missing id');
      if (allIds.has(node.id)) fail(where + ': duplicate node id');
      allIds.add(node.id);
      if (!NODE_TYPES.has(node.type)) {
        fail(where + ': unknown node type ' + node.type);
        continue;
      }
      if (node.type === 'scene') {
        checkLineArray(where + '.lines', node.lines);
        if (!node.lines || node.lines.length === 0) fail(where + ': scene needs lines');
      } else if (node.type === 'speaker') {
        if (!node.speaker) fail(where + ': speaker needs a name');
        checkLineArray(where + '.lines', node.lines);
        if (!node.lines || node.lines.length === 0) fail(where + ': speaker needs lines');
      } else if (node.type === 'choice') {
        choiceCount += 1;
        checkText(where + '.prompt', node.prompt);
        if (!Array.isArray(node.options) || node.options.length < 2 || node.options.length > 3) {
          fail(where + ': choice needs 2 or 3 options');
        }
        const optionIds = new Set();
        for (const option of node.options || []) {
          if (!option.id || !option.label) fail(where + ': option needs id and label');
          if (optionIds.has(option.id)) fail(where + ': duplicate option id ' + option.id);
          optionIds.add(option.id);
          checkText(where + ' option ' + option.id + ' label', option.label);
          if (!Array.isArray(option.reply) || option.reply.length === 0) fail(where + ' option ' + option.id + ': reply is required');
          checkLineArray(where + ' option ' + option.id + ' reply', option.reply);
          if (!option.flag || !option.flag.name || !option.flag.value) fail(where + ' option ' + option.id + ': flag is required');
        }
      } else if (node.type === 'task') {
        taskCount += 1;
        if (!node.taskId) fail(where + ': taskId is required');
        if (!tasks || !tasks[node.taskId]) fail(where + ': task \'' + node.taskId + '\' does not exist in tasks.json');
        usedTasks.add(node.taskId);
      } else if (node.type === 'reflection') {
        reflectionCount += 1;
        if (!Array.isArray(node.prompts) || node.prompts.length === 0) fail(where + ': reflection needs prompts');
        for (const p of node.prompts || []) checkText(where + ' prompt', p);
        if (node.hint) checkText(where + '.hint', node.hint);
      } else if (node.type === 'reward') {
        rewardCount += 1;
        if (!node.note || !notesById.has(node.note)) fail(where + ': reward note \'' + node.note + '\' not found in story notes');
        else {
          if (notesById.get(node.note).chapter !== meta.number) fail(where + ': note ' + node.note + ' belongs to another chapter');
          usedNotes.add(node.note);
        }
        if (node.lines) checkLineArray(where + '.lines', node.lines);
      } else if (node.type === 'end') {
        endNode = node;
        if (node.lines) checkLineArray(where + '.lines', node.lines);
      }

      // Forbidden words in story text (all strings, including conditional lines).
      const strings = [];
      const collect = (value) => {
        if (typeof value === 'string') strings.push(value);
        else if (Array.isArray(value)) value.forEach(collect);
        else if (value && typeof value === 'object') {
          if (typeof value.text === 'string') strings.push(value.text);
          if (value.label) strings.push(value.label);
          if (value.prompt) strings.push(value.prompt);
          if (value.reply) collect(value.reply);
          if (value.options) collect(value.options);
        }
      };
      collect(node.lines);
      collect(node.prompt);
      collect(node.options);
      for (const text of strings) {
        FORBIDDEN_IN_STORY.forEach((word, wi) => {
          if (FORBIDDEN_RES[wi].test(text)) fail(where + ': forbidden word \'' + word + '\' in "' + text + '"');
        });
      }
    }

    if (choiceCount !== 1) fail('chapter ' + meta.number + ': must have exactly one choice (found ' + choiceCount + ')');
    if (taskCount !== 1) fail('chapter ' + meta.number + ': must have exactly one task (found ' + taskCount + ')');
    if (reflectionCount !== 1) fail('chapter ' + meta.number + ': must have exactly one reflection (found ' + reflectionCount + ')');
    if (rewardCount !== 1) fail('chapter ' + meta.number + ': must have exactly one reward (found ' + rewardCount + ')');
    const isFinal = meta.number === chapterNumbers[chapterNumbers.length - 1];
    if (isFinal && !endNode) fail('chapter ' + meta.number + ': final chapter needs an end node');
    if (isFinal && endNode && !endNode.title) fail('chapter ' + meta.number + ': end node needs a title');
    if (!isFinal && endNode) fail('chapter ' + meta.number + ': only the final chapter may have an end node');

    const words = storyWordCount(chapter);
    console.log('Chapter ' + meta.number + ' "' + meta.title + '": ' + words + ' story words');
    if (words < 150 || words > 300) fail('chapter ' + meta.number + ': story word count ' + words + ' is outside 170-280 (soft 150-300)');
    else if (words < 170 || words > 280) warnings.push('chapter ' + meta.number + ': story word count ' + words + ' is outside 170-280');
  }

  for (const id of Object.keys(tasks || {})) {
    if (!usedTasks.has(id)) warnings.push('tasks.json: task ' + id + ' is not used by any chapter');
  }
  for (const id of notesById.keys()) {
    if (!usedNotes.has(id)) fail('story ' + entry.id + ': note ' + id + ' is not used by any reward');
  }

  // Task structure and limits
  for (const [id, task] of Object.entries(tasks || {})) {
    const where = 'task ' + id;
    for (const field of ['title', 'goal', 'why', 'paths', 'doneWhen']) {
      if (!task[field]) fail(where + ': missing ' + field);
    }
    checkText(where + '.title', task.title);
    checkText(where + '.goal', task.goal);
    checkText(where + '.why', task.why);
    checkText(where + '.doneWhen', task.doneWhen);
    if (!task.paths || !task.paths.quick || !task.paths.full) {
      fail(where + ': needs quick and full paths');
      continue;
    }
    const { quick, full } = task.paths;
    // Every Quick step takes 2-3 minutes (game-systems C-1). Every Full step takes 5-10 minutes.
    if (!Number.isFinite(quick.minutes) || !(quick.minutes >= 2 && quick.minutes <= 3)) fail(where + ': quick minutes must be 2-3');
    if (!Number.isFinite(full.minutes) || !(full.minutes >= 5 && full.minutes <= 10)) fail(where + ': full minutes must be 5-10');
    if (quick.minutes > full.minutes) fail(where + ': quick minutes must not exceed full minutes');
    // The optional timer must offer the same durations as the two paths.
    if (task.timer && task.timer.offered) {
      const tm = task.timer.minutes || {};
      if (tm.quick !== quick.minutes) fail(where + ': timer.minutes.quick (' + tm.quick + ') must equal quick minutes (' + quick.minutes + ')');
      if (tm.full !== full.minutes) fail(where + ': timer.minutes.full (' + tm.full + ') must equal full minutes (' + full.minutes + ')');
    }
    for (const [name, p] of [['quick', quick], ['full', full]]) {
      if (!Array.isArray(p.steps) || p.steps.length === 0) fail(where + ': ' + name + ' needs steps');
      let stepWords = 0;
      (p.steps || []).forEach((step, i) => {
        checkText(where + ' ' + name + ' step ' + (i + 1), step, { maxWords: 14 });
        stepWords += countWords(step);
      });
      if (name === 'quick' && stepWords >= 60) fail(where + ': quick steps must be under 60 words');
      if (p.summary) checkText(where + ' ' + name + ' summary', p.summary);
    }
    if (task.safety !== null && typeof task.safety !== 'string') fail(where + ': safety must be a string or null');
    if (task.safety) checkText(where + '.safety', task.safety);
  }
}

if (warnings.length) {
  console.log('\nWarnings:');
  for (const w of warnings) console.log('  - ' + w);
}

if (errors.length) {
  console.error('\nContent validation failed with ' + errors.length + ' error(s):');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}

console.log('\nContent validation passed.');
