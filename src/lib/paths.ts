export const basePath = `${import.meta.env.BASE_URL.replace(/\/+$/, '')}/`;
export const sitePath = (value: string) => `${basePath}${value.replace(/^\/+/, '')}`;
