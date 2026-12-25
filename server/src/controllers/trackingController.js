import * as contactService from '../services/contactService.js';
import * as followUpService from '../services/followUpService.js';
import { getToday } from '../services/todayService.js';

export async function today(req, res) {
  res.json(await getToday(req.user));
}

export async function deleteInteraction(req, res) {
  await contactService.deleteInteraction(req.user.id, req.params.id);
  res.status(204).end();
}

export async function updateReply(req, res) {
  const reply = await contactService.updateReply(req.user.id, req.params.id, req.body);
  res.json({ reply });
}

export async function updateFollowUp(req, res) {
  const { completed } = req.body;
  const followUp = await followUpService.setCompleted(req.user.id, req.params.id, completed);
  res.json({ followUp });
}

export async function deleteFollowUp(req, res) {
  await followUpService.deleteFollowUp(req.user.id, req.params.id);
  res.status(204).end();
}
