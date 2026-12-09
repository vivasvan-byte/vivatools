// MIT nepalibhasha; pinned source in NEPALI_DATA.md.
import { CHARACTER_MAP } from "./preeti-map.ts";

const POST_RULES: [RegExp, string][] = [
  [/्ा/g, ""],
  [/(त्र|त्त)([^उभप]+?)m/g, "$1m$2"],
  [/त्रm/g, "क्र"],
  [/त्तm/g, "क्त"],
  [/व्रm/g, "क्र"],
  [/([^उभप]+?)m/g, "m$1"],
  [/उm/g, "ऊ"],
  [/भm/g, "झ"],
  [/पm/g, "फ"],
  [/इ\{/g, "ई"],
  [/ि((.्)*[^्])/g, "$1ि"],
  [/(.[ािीुूृेैोौंःँ]*?)\{/g, "{$1"],
  [/((.्)*)\{/g, "{$1"],
  [/\{/g, "र्"],
  [/([ाीुूृेैोौंःँ]+?)(्(.्)*[^्])/g, "$2$1"],
  [/्([ाीुूृेैोौंःँ]+?)((.्)*[^्])/g, "्$2$1"],
  [/([ंँ])([ािीुूृेैोौः]*)/g, "$2$1"],
  [/ँँ/g, "ँ"],
  [/ंं/g, "ं"],
  [/ेे/g, "े"],
  [/ैै/g, "ै"],
  [/ुु/g, "ु"],
  [/ूू/g, "ू"],
  [/^ः/g, ":"],
  [/टृ/g, "ट्ट"],
  [/ेा/g, "ाे"],
  [/ैा/g, "ाै"],
  [/अाे/g, "ओ"],
  [/अाै/g, "औ"],
  [/अा/g, "आ"],
  [/एे/g, "ऐ"],
  [/ाे/g, "ो"],
  [/ाै/g, "ौ"],
];

export function preetiToUnicode(text: string): string {
  const charMap = CHARACTER_MAP;
  const tokens = text.split(/(\s+)/);
  const out: string[] = [];

  for (const token of tokens) {
    if (!token || /^\s+$/.test(token)) {
      out.push(token);
      continue;
    }

    let mapped = "";
    for (const ch of token) {
      mapped += charMap[ch] ?? ch;
    }

    for (const [pattern, replacement] of POST_RULES) {
      mapped = mapped.replace(pattern, replacement);
    }
    out.push(mapped);
  }

  return out.join("");
}
