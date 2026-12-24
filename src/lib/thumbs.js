export const FEATURED_SIZES =
  '(max-width: 699px) 40vw, (max-width: 899px) 28vw, (max-width: 999px) 22vw, 18vw';

export const GRID_SIZES = '(max-width: 899px) 50vw, 25vw';

export function thumbSrcSet(url) {
  if (!url) return undefined;
  const marker = '/storage/v1/object/public/';
  const index = url.indexOf(marker);
  if (index === -1) return undefined;
  const origin = url.slice(0, index);
  const objectPath = url.slice(index + marker.length);
  const small = `${origin}/storage/v1/render/image/public/${objectPath}?width=240&resize=contain`;
  return `${small} 240w, ${url} 360w`;
}
