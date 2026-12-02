export default function rehypeImageCaptions() {
  return tree => {
    const visit = node => {
      if (!Array.isArray(node.children)) return;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child.type === 'element' && child.tagName === 'p' && child.children?.length === 1) {
          const image = child.children[0];
          const caption = image?.type === 'element' && image.tagName === 'img' && image.properties?.title;
          if (typeof caption === 'string' && caption.trim()) {
            node.children[i] = { type: 'element', tagName: 'figure', properties: {}, children: [image, { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: caption }] }] };
            continue;
          }
        }
        visit(child);
      }
    };
    visit(tree);
  };
}
