import Person from '../models/Person.js';
import * as peopleService from '../services/peopleService.js';
import { findOwned } from '../utils/findOwned.js';

export async function getPeople(req, res) {
  const search = String(req.query.search ?? '').trim();
  res.json({ people: await peopleService.listPeople(req.user.id, search) });
}

export async function createPerson(req, res) {
  const person = await peopleService.createPerson(req.user.id, req.body);
  res.status(201).json({ person });
}

export async function getPerson(req, res) {
  res.json({ person: await findOwned(Person, req.params.id, req.user.id) });
}

export async function updatePerson(req, res) {
  const person = await peopleService.updatePerson(req.user.id, req.params.id, req.body);
  res.json({ person });
}

export async function deletePerson(req, res) {
  await peopleService.deletePerson(req.user.id, req.params.id);
  res.status(204).end();
}
