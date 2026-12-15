// Self-developed Guowen visit CRM, reused functions only. No business directory or real activity.
const seen = (r) => r.status === "已拜访" || r.logs.some((l) => l.visited);
function mergeRecord(existing, incoming) {
  if (!existing) return incoming;
  const newer = incoming.updatedAt > existing.updatedAt ? incoming : existing;
  const logs = new Map(existing.logs.map((l) => [l.id, l]));
  for (const l of incoming.logs) if (!logs.has(l.id)) logs.set(l.id, l);
  if (newer === existing && logs.size === existing.logs.length) return null;
  return { ...newer, logs: [...logs.values()].sort((a, b) => b.at - a.at) };
}
export {seen,mergeRecord}
