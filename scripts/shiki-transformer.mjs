function highlighted(meta, number) {
  const matches = /\{([\d,\- ]+)\}/.exec(meta);
  if (!matches) return false;
  return matches[1].split(',').some(part => {
    const [start, end = start] = part.trim().split('-').map(Number);
    return number >= start && number <= end;
  });
}
export const codeTransformer = {
  name: 'archive-code-features',
  pre(node) {
    const meta = this.options.meta?.__raw || '';
    if (/\bshowLineNumbers\b/.test(meta)) this.addClassToHast(node, 'show-line-numbers');
    if (/\bterminal\b/.test(meta)) this.addClassToHast(node, 'terminal-output');
  },
  line(node, line) {
    if (highlighted(this.options.meta?.__raw || '', line)) this.addClassToHast(node, 'highlighted-line');
  },
};
