// Generador de UUID v4 simple sin dependencias externas
let counter = 1;

export function uuidv4(): string {
  const ts = Date.now().toString(16).padStart(12, "0");
  const rand = Math.random().toString(16).slice(2).padStart(8, "0");
  const seq = (counter++).toString(16).padStart(4, "0");
  return `${ts.slice(0, 8)}-${ts.slice(8, 12)}-4${rand.slice(0, 3)}-a${rand.slice(3, 6)}-${seq}${rand.slice(6)}`;
}
