export function getImageFitClass(fit?: string): string {
  if (fit === "contain") return "object-contain p-2";
  if (fit === "bottom") return "object-cover object-bottom";
  return "object-cover object-center";
}
