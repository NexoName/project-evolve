// Loads the story content JSON. Cached in memory for the session.

export class ContentError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'ContentError';
    this.cause = cause;
  }
}

const BASE = './content/';
let manifest = null;
let storyEntry = null;
let story = null;
let tasks = null;
let storyDir = '';
const chapterCache = new Map();

async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url, { cache: 'no-cache' });
  } catch (err) {
    throw new ContentError('The content could not be reached.', err);
  }
  if (!response.ok) {
    throw new ContentError('The content returned an error (' + response.status + ').');
  }
  try {
    return await response.json();
  } catch (err) {
    throw new ContentError('The content could not be read.', err);
  }
}

export async function loadContent() {
  manifest = await fetchJson(BASE + 'manifest.json');
  if (!manifest || !Array.isArray(manifest.stories) || manifest.stories.length === 0) {
    throw new ContentError('The content manifest is empty.');
  }
  storyEntry = manifest.stories.find((s) => s.id === manifest.defaultStory) || manifest.stories[0];
  const storyPath = storyEntry.path || '';
  storyDir = BASE + storyPath.replace(/\/?[^/]*$/, '');
  if (!storyDir.endsWith('/')) storyDir += '/';
  story = await fetchJson(BASE + storyPath);
  tasks = await fetchJson(storyDir + 'tasks.json');
  chapterCache.clear();
  return { manifest, story, tasks };
}

export function getManifest() {
  return manifest;
}

export function getStoryEntry() {
  return storyEntry;
}

export function getStory() {
  return story;
}

export function getTasks() {
  return tasks;
}

export function getStoryDir() {
  return storyDir;
}

export function getChapterMeta(number) {
  return (story && story.chapters ? story.chapters : []).find((c) => c.number === Number(number)) || null;
}

export async function loadChapter(number) {
  const n = Number(number);
  const meta = getChapterMeta(n);
  if (!meta) throw new ContentError('Chapter ' + n + ' was not found.');
  if (chapterCache.has(n)) return chapterCache.get(n);
  const chapter = await fetchJson(storyDir + meta.file);
  if (!chapter || !Array.isArray(chapter.nodes)) {
    throw new ContentError('Chapter ' + n + ' is not valid.');
  }
  chapterCache.set(n, chapter);
  return chapter;
}

export function getChapter(number) {
  return chapterCache.get(Number(number)) || null;
}

export function isLoaded() {
  return !!(manifest && story && tasks);
}

export async function ensureLoaded() {
  if (!isLoaded()) await loadContent();
}

// Finds the node type at a saved index without loading a screen (used for routing).
export function nodeTypeAt(chapter, index) {
  if (!chapter || !Array.isArray(chapter.nodes)) return null;
  const node = chapter.nodes[index];
  return node ? node.type : null;
}
