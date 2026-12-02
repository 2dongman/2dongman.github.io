const meaningful = node => {
  if (node.type === 'heading') return false;
  if (typeof node.value === 'string') return node.value.trim().length > 0;
  if (Array.isArray(node.children)) return node.children.some(meaningful);
  return true;
};

export default function remarkProjectSections() {
  return (tree, file) => {
    const source = String(file.path || '').replaceAll('\\', '/');
    if (!source.includes('/content/projects/')) return;
    const nodes = tree.children;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const node = nodes[i];
      if (node.type !== 'heading') continue;
      let end = i + 1;
      while (end < nodes.length && !(nodes[end].type === 'heading' && nodes[end].depth <= node.depth)) end++;
      if (!nodes.slice(i + 1, end).some(meaningful)) nodes.splice(i, 1);
    }
  };
}
