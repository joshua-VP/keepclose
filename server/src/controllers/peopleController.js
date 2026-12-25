import * as contactService from '../services/contactService.js';
import * as followUpService from '../services/followUpService.js';
import * as peopleService from '../services/peopleService.js';

export async function getPeople(req, res) {
  const search = String(req.query.search ?? '').trim();
  res.json({ people: await peopleService.listPeople(req.user, search) });
}

export async function createPerson(req, res) {
  const person = await peopleService.createPerson(req.user, req.body);
  res.status(201).json({ person });
}

export async function getPerson(req, res) {
  res.json(await peopleService.getPersonDetails(req.user, req.params.id));
}

export async function updatePerson(req, res) {
  const person = await peopleService.updatePerson(req.user, req.params.id, req.body);
  res.json({ person });
}

export async function deletePerson(req, res) {
  await peopleService.deletePerson(req.user, req.params.id);
  res.status(204).end();
}

export async function addNote(req, res) {
  const note = await peopleService.addNote(req.user, req.params.id, req.body.text);
  res.status(201).json({ note });
}

export async function deleteNote(req, res) {
  await peopleService.deleteNote(req.user, req.params.id, req.params.noteId);
  res.status(204).end();
}

export async function logContact(req, res) {
  const interaction = await contactService.logContact(req.user.id, req.params.id, req.body);
  res.status(201).json({ interaction });
}

export async function oweReply(req, res) {
  res.json({ reply: await contactService.oweReply(req.user.id, req.params.id) });
}

export async function addFollowUp(req, res) {
  const followUp = await followUpService.addFollowUp(req.user.id, req.params.id, req.body);
  res.status(201).json({ followUp });
}
