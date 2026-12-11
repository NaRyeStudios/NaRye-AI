const LEVELS = ["none", "read", "create", "edit", "full"];
const DEFAULTS = { github: "edit", vercel: "edit", documents: "edit", notes: "edit", gmail: "create", calendar: "create", research: "read", fitness: "read", whatsapp: "read", social: "create", finance: "read" };
const ACTION_RULES = { read: { minimum: "read", confirmation: false }, create: { minimum: "create", confirmation: false }, edit: { minimum: "edit", confirmation: false }, send: { minimum: "create", confirmation: true }, post: { minimum: "create", confirmation: true }, deploy: { minimum: "edit", confirmation: true }, delete: { minimum: "full", confirmation: true }, transfer: { minimum: "full", confirmation: true } };
function rank(level) { return LEVELS.indexOf(level); }
export function normalizePermissions(input = {}) { return Object.fromEntries(Object.entries(DEFAULTS).map(([key, fallback]) => [key, LEVELS.includes(input[key]) ? input[key] : fallback])); }
export function getPermissionState(input = {}) { return { defaults: DEFAULTS, levels: normalizePermissions(input), levelsAvailable: LEVELS, actions: ACTION_RULES }; }
export function authorize({ connector, action, permissions = {}, confirmed = false }) {
  const level = normalizePermissions(permissions)[connector] || "none"; const rule = ACTION_RULES[action];
  if (!rule) return { allowed: false, reason: "Unknown action." };
  if (rank(level) < rank(rule.minimum)) return { allowed: false, reason: "Permission '" + level + "' does not allow " + action + " on " + connector + "." };
  if (rule.confirmation && !confirmed) return { allowed: false, requiresConfirmation: true, reason: "Confirmation required for " + action + " on " + connector + "." };
  return { allowed: true, requiresConfirmation: false };
}
