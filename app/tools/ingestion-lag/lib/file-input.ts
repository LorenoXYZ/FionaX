import { MAX_CHARACTERS } from "../schema";
export async function readLocalInput(file: File): Promise<string> {
  if (file.size > MAX_CHARACTERS) throw new Error(`File exceeds ${MAX_CHARACTERS.toLocaleString("en-US")} bytes. Use a smaller JSON file.`);
  const raw = await file.text();
  if (raw.length > MAX_CHARACTERS) throw new Error("File exceeds the input character limit.");
  return raw;
}
