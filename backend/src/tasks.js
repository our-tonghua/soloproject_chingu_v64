const STATUSES = new Set(['todo', 'doing', 'done']);
const TITLE_MAX = 120;
const NOTES_MAX = 2000;

export function isStatus(value) {
  return STATUSES.has(value);
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : null;
}

export function parseCreate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Expected a JSON object' };
  }

  const title = cleanText(body.title);
  const notes = body.notes === undefined ? '' : cleanText(body.notes);

  if (!title) return { error: 'Title is required' };
  if (title.length > TITLE_MAX) {
    return { error: `Title must be ${TITLE_MAX} characters or fewer` };
  }
  if (notes === null) return { error: 'Notes must be text' };
  if (notes.length > NOTES_MAX) {
    return { error: `Notes must be ${NOTES_MAX} characters or fewer` };
  }

  return { value: { title, notes } };
}

export function parseUpdate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Expected a JSON object' };
  }

  const patch = {};

  if ('title' in body) {
    const title = cleanText(body.title);
    if (!title) return { error: 'Title is required' };
    if (title.length > TITLE_MAX) {
      return { error: `Title must be ${TITLE_MAX} characters or fewer` };
    }
    patch.title = title;
  }

  if ('notes' in body) {
    const notes = cleanText(body.notes);
    if (notes === null) return { error: 'Notes must be text' };
    if (notes.length > NOTES_MAX) {
      return { error: `Notes must be ${NOTES_MAX} characters or fewer` };
    }
    patch.notes = notes;
  }

  if ('status' in body) {
    if (!isStatus(body.status)) {
      return { error: 'Status must be todo, doing, or done' };
