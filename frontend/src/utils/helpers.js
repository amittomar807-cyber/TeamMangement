export const uid = () => Math.random().toString(36).slice(2, 10);
export const now = () => new Date().toISOString();
export const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
export const isOverdue = (due) => due && new Date(due) < new Date();
export const daysLeft = (due) => {
  if (!due) return null;
  const diff = new Date(due) - new Date();
  return Math.ceil(diff / 86400000);
};
