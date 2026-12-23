/**
 * Quote integer JSON numbers so 64-bit paging tokens keep every digit.
 * JSON.parse would otherwise round values above Number.MAX_SAFE_INTEGER.
 */
export function quoteJsonIntegers(raw: string): string {
  let output = "";
  let index = 0;
  let inString = false;
  let escaped = false;

  while (index < raw.length) {
    const char = raw[index];

    if (inString) {
      output += char;
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === "\"") inString = false;
      index += 1;
      continue;
    }

    if (char === "\"") {
      inString = true;
      output += char;
      index += 1;
      continue;
    }

    if (char === "-" || (char >= "0" && char <= "9")) {
      const start = index;
      if (char === "-") index += 1;
      if (index >= raw.length || raw[index] < "0" || raw[index] > "9") {
        output += raw.slice(start, index);
        continue;
      }
      while (index < raw.length && raw[index] >= "0" && raw[index] <= "9") index += 1;
      const isInteger = index >= raw.length || (raw[index] !== "." && raw[index] !== "e" && raw[index] !== "E");
      if (isInteger) {
        output += `"${raw.slice(start, index)}"`;
        continue;
      }
      while (index < raw.length && /[0-9eE+.\-]/.test(raw[index])) index += 1;
      output += raw.slice(start, index);
      continue;
    }

    output += char;
    index += 1;
  }

  return output;
}

export function parseExactJson(raw: string): unknown {
  return JSON.parse(quoteJsonIntegers(raw));
}
