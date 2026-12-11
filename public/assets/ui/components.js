/** Shared view components. Escape user data before passing heading/description markup. */
import { escapeHtml } from "./shell.js";
const formatDate = (value) => value ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(value)) : "—";
const button = (text, action, attributes = "", style = "") => `<button type="button" class="btn ${style}" data-action="${action}" ${attributes}>${text}</button>`;
const link = (text, path, style = "") => `<a class="btn ${style}" href="#/${path}">${text}</a>`;
const pageHeading = (heading, description, actions = "") => `<div class="page-head"><div><h1>${heading}</h1><p>${description}</p></div>${actions ? `<div class="actions">${actions}</div>` : ""}</div>`;
const emptyState = (heading, description) => `<div class="empty"><h3>${heading}</h3><p>${description}</p></div>`;
const stateBadge = (text, type = "") => `<span class="badge-state ${type}">${text}</span>`;
export {
  button,
  emptyState,
  escapeHtml,
  formatDate,
  link,
  pageHeading,
  stateBadge
};
