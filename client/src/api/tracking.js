import { apiRequest } from './client.js';

const SNOOZE_MS = 3 * 60 * 60 * 1000;

const post = (path, body) => apiRequest(path, { method: 'POST', body });
const patch = (path, body) => apiRequest(path, { method: 'PATCH', body });
const remove = (path) => apiRequest(path, { method: 'DELETE' });

export const logContact = (personId, details) =>
  post(`/people/${personId}/interactions`, details);
export const deleteInteraction = (id) => remove(`/interactions/${id}`);

export const oweReply = (personId) => post(`/people/${personId}/reply`);
export const settleReply = (id, status) => patch(`/replies/${id}`, { status });
export const snoozeReply = (id) =>
  patch(`/replies/${id}`, { remindAt: new Date(Date.now() + SNOOZE_MS).toISOString() });

export const addNote = (personId, text) => post(`/people/${personId}/notes`, { text });
export const deleteNote = (personId, noteId) =>
  remove(`/people/${personId}/notes/${noteId}`);

export const addFollowUp = (personId, details) =>
  post(`/people/${personId}/follow-ups`, details);
export const completeFollowUp = (id) => patch(`/follow-ups/${id}`, { completed: true });
export const deleteFollowUp = (id) => remove(`/follow-ups/${id}`);
