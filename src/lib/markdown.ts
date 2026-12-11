import yaml from 'js-yaml';

export function parseMD(raw: string) {
  // Handle both LF (\n) and Windows CRLF (\r\n) line endings reliably
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n([\s\S]*))?$/);
  if (!match) return { data: {}, content: raw };
  const frontmatter = match[1];
  const content = match[2] || '';

  let data: any = {};
  try {
    data = yaml.load(frontmatter) || {};
  } catch (e) {
    console.error("YAML Parse Error:", e);
  }
  return { data, content };
}
