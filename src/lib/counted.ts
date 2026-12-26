const COUNTED = ["/book", "/privacy", "/terms"];
/**
 * The only addresses Google Analytics may hear about. "What's on your mind?"
 * pages and single blog posts are left out on purpose: which one you open says something about your health.
 */
export const counted = (path: string) => path === "/" || path === "/blogs" || COUNTED.some((p) => path === p || path.startsWith(`${p}/`));
