export async function updateSettings(req, res) {
  req.user.set(req.body);
  await req.user.save();
  res.json({ user: req.user.toPublic() });
}
