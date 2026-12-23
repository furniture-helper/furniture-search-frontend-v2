export function isExternalImageSource(src: string): boolean {
    try {
        const url = new URL(src.startsWith("//") ? `https:${src}` : src);
        return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
    } catch {
        return false;
    }
}
