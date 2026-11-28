// A few components render strings as HTML (dangerouslySetInnerHTML) so page
// copy can contain <br>, <strong> and links. Those strings are written in the
// code; anything that comes from the database (site settings edited in the
// dashboard) must go through escapeHtml before it's mixed into one, so a
// stored value can never become markup or script on the public site.
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);
}
