import * as fs from "fs";
import * as path from "path";
import { GRAMMAR_TAGS, TAG_TO_SEED_FILE, TAG_TO_PREFIX, GrammarTag } from "./grammarTags";

// ─── Types ───────────────────────────────────────────────────
interface SeedItem {
  jp: string;
  en: string;
  subTag?: string;
}

interface TranslationItem {
  id: string;
  grammarTag: string;
  subTag: string;
  jp: string;
  en: string;
}

// ─── Substitution tables for variation generation ────────────
const NAME_PAIRS: [string, string][] = [
  ["トム", "Tom"],
  ["メアリー", "Mary"],
  ["ケン", "Ken"],
  ["リサ", "Lisa"],
  ["ボブ", "Bob"],
  ["エミ", "Emi"],
  ["マイク", "Mike"],
  ["ユミ", "Yumi"],
];

const SUBJECT_JP_NAMES = NAME_PAIRS.map(([jp]) => jp);
const SUBJECT_EN_NAMES = NAME_PAIRS.map(([, en]) => en);

// Object variations (nouns that can be swapped in certain patterns)
const OBJECT_SWAPS: Record<string, [string, string][]> = {
  food: [
    ["パン", "bread"],
    ["ケーキ", "a cake"],
    ["サンドイッチ", "a sandwich"],
    ["カレー", "curry"],
    ["サラダ", "a salad"],
    ["ピザ", "pizza"],
  ],
  sport: [
    ["サッカー", "soccer"],
    ["テニス", "tennis"],
    ["野球", "baseball"],
    ["バスケットボール", "basketball"],
    ["バレーボール", "volleyball"],
  ],
  instrument: [
    ["ピアノ", "the piano"],
    ["ギター", "the guitar"],
    ["バイオリン", "the violin"],
    ["フルート", "the flute"],
  ],
  place: [
    ["公園", "the park"],
    ["図書館", "the library"],
    ["学校", "school"],
    ["駅", "the station"],
    ["病院", "the hospital"],
  ],
};

// Time expression variations
const TIME_SWAPS_PAST: [string, string][] = [
  ["昨日", "yesterday"],
  ["先週", "last week"],
  ["先月", "last month"],
  ["去年", "last year"],
  ["今朝", "this morning"],
  ["昨夜", "last night"],
];

const TIME_SWAPS_FUTURE: [string, string][] = [
  ["明日", "tomorrow"],
  ["来週", "next week"],
  ["来月", "next month"],
  ["来年", "next year"],
  ["今夜", "tonight"],
];

// ─── Variation generation ────────────────────────────────────

function generateNameVariations(item: SeedItem): SeedItem[] {
  const variations: SeedItem[] = [];

  for (const [jpName, enName] of NAME_PAIRS) {
    // Check if any name in the item can be swapped
    for (const [otherJp, otherEn] of NAME_PAIRS) {
      if (otherJp === jpName) continue;
      if (item.jp.includes(otherJp) && item.en.includes(otherEn)) {
        const newJp = item.jp.replace(otherJp, jpName);
        const newEn = item.en.replace(otherEn, enName);
        if (newJp !== item.jp) {
          variations.push({ jp: newJp, en: newEn, subTag: item.subTag });
        }
      }
    }
  }

  return variations;
}

function generateTimeVariations(item: SeedItem, swaps: [string, string][]): SeedItem[] {
  const variations: SeedItem[] = [];

  for (const [timeJp, timeEn] of swaps) {
    for (const [otherJp, otherEn] of swaps) {
      if (otherJp === timeJp) continue;
      if (item.jp.includes(otherJp) && item.en.includes(otherEn)) {
        const newJp = item.jp.replace(otherJp, timeJp);
        const newEn = item.en.replace(otherEn, timeEn);
        if (newJp !== item.jp) {
          variations.push({ jp: newJp, en: newEn, subTag: item.subTag });
        }
      }
    }
  }

  return variations;
}

function generateObjectVariations(item: SeedItem): SeedItem[] {
  const variations: SeedItem[] = [];

  for (const category of Object.values(OBJECT_SWAPS)) {
    for (const [objJp, objEn] of category) {
      for (const [otherJp, otherEn] of category) {
        if (otherJp === objJp) continue;
        if (item.jp.includes(otherJp) && item.en.includes(otherEn)) {
          const newJp = item.jp.replace(otherJp, objJp);
          const newEn = item.en.replace(otherEn, objEn);
          if (newJp !== item.jp) {
            variations.push({ jp: newJp, en: newEn, subTag: item.subTag });
          }
        }
      }
    }
  }

  return variations;
}

// Determine which time swaps to use based on grammar tag
function getTimeSwapsForTag(tag: GrammarTag): [string, string][] {
  if (
    tag.includes("過去") ||
    tag.includes("現在完了") ||
    tag.includes("不規則動詞") ||
    tag.includes("受動態")
  ) {
    return TIME_SWAPS_PAST;
  }
  if (tag.includes("未来")) {
    return TIME_SWAPS_FUTURE;
  }
  return [];
}

function generateVariationsForTag(seeds: SeedItem[], tag: GrammarTag, targetCount: number): SeedItem[] {
  const allItems: SeedItem[] = [...seeds];
  const seenJp = new Set(seeds.map((s) => s.jp));
  const seenEn = new Set(seeds.map((s) => s.en));

  function addIfUnique(item: SeedItem): boolean {
    if (seenJp.has(item.jp) || seenEn.has(item.en)) return false;
    seenJp.add(item.jp);
    seenEn.add(item.en);
    allItems.push(item);
    return true;
  }

  // Round 1: Name variations
  for (const seed of seeds) {
    if (allItems.length >= targetCount) break;
    const nameVars = generateNameVariations(seed);
    for (const v of nameVars) {
      if (allItems.length >= targetCount) break;
      addIfUnique(v);
    }
  }

  // Round 2: Time variations
  const timeSwaps = getTimeSwapsForTag(tag);
  if (timeSwaps.length > 0) {
    for (const seed of seeds) {
      if (allItems.length >= targetCount) break;
      const timeVars = generateTimeVariations(seed, timeSwaps);
      for (const v of timeVars) {
        if (allItems.length >= targetCount) break;
        addIfUnique(v);
      }
    }
  }

  // Round 3: Object variations
  for (const seed of seeds) {
    if (allItems.length >= targetCount) break;
    const objVars = generateObjectVariations(seed);
    for (const v of objVars) {
      if (allItems.length >= targetCount) break;
      addIfUnique(v);
    }
  }

  // Round 4: Combined name + time variations
  if (timeSwaps.length > 0) {
    for (const seed of seeds) {
      if (allItems.length >= targetCount) break;
      const nameVars = generateNameVariations(seed);
      for (const nv of nameVars) {
        if (allItems.length >= targetCount) break;
        const timeVars = generateTimeVariations(nv, timeSwaps);
        for (const tv of timeVars) {
          if (allItems.length >= targetCount) break;
          addIfUnique(tv);
        }
      }
    }
  }

  // Round 5: Combined name + object variations
  for (const seed of seeds) {
    if (allItems.length >= targetCount) break;
    const nameVars = generateNameVariations(seed);
    for (const nv of nameVars) {
      if (allItems.length >= targetCount) break;
      const objVars = generateObjectVariations(nv);
      for (const ov of objVars) {
        if (allItems.length >= targetCount) break;
        addIfUnique(ov);
      }
    }
  }

  return allItems;
}

// ─── Main generate function ─────────────────────────────────

function generate(): void {
  const seedsDir = path.join(__dirname, "seeds");
  const outputPath = path.join(__dirname, "..", "data", "translation_items.json");
  const targetPerTag = 60;

  const allItems: TranslationItem[] = [];
  const globalJp = new Set<string>();
  const globalEn = new Set<string>();
  let duplicateCount = 0;

  console.log("=== Grammar Translation Data Generator ===\n");

  for (const tag of GRAMMAR_TAGS) {
    const seedFile = TAG_TO_SEED_FILE[tag];
    const prefix = TAG_TO_PREFIX[tag];
    const seedPath = path.join(seedsDir, seedFile);

    if (!fs.existsSync(seedPath)) {
      console.error(`ERROR: Seed file not found for tag "${tag}": ${seedPath}`);
      process.exit(1);
    }

    const rawSeeds: SeedItem[] = JSON.parse(fs.readFileSync(seedPath, "utf-8"));
    console.log(`[${tag}] Seeds loaded: ${rawSeeds.length}`);

    // Generate variations to reach target count
    const expanded = generateVariationsForTag(rawSeeds, tag, targetPerTag);

    // Convert to TranslationItem with dedup check
    let counter = 1;
    for (const item of expanded) {
      // Global dedup
      if (globalJp.has(item.jp) || globalEn.has(item.en)) {
        duplicateCount++;
        continue;
      }
      globalJp.add(item.jp);
      globalEn.add(item.en);

      const id = `JH-${prefix}-${String(counter).padStart(4, "0")}`;
      allItems.push({
        id,
        grammarTag: tag,
        subTag: item.subTag || "一般",
        jp: item.jp,
        en: item.en,
      });
      counter++;
    }

    console.log(`  → Generated: ${counter - 1} items (target: ${targetPerTag})`);
  }

  // Validate all grammar tags in data match the constant
  const tagsInData = new Set(allItems.map((i) => i.grammarTag));
  for (const tag of GRAMMAR_TAGS) {
    if (!tagsInData.has(tag)) {
      console.warn(`WARNING: No items for tag "${tag}"`);
    }
  }
  for (const tag of tagsInData) {
    if (!(GRAMMAR_TAGS as readonly string[]).includes(tag)) {
      console.error(`ERROR: Unknown grammarTag in data: "${tag}"`);
      process.exit(1);
    }
  }

  // Ensure output directory exists
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Write output
  fs.writeFileSync(outputPath, JSON.stringify(allItems, null, 2), "utf-8");

  console.log(`\n=== Summary ===`);
  console.log(`Total items: ${allItems.length}`);
  console.log(`Duplicates removed: ${duplicateCount}`);
  console.log(`Tags covered: ${tagsInData.size}/${GRAMMAR_TAGS.length}`);
  console.log(`Output: ${outputPath}`);

  // Per-tag breakdown
  console.log(`\n=== Per-tag breakdown ===`);
  const tagCounts: Record<string, number> = {};
  for (const item of allItems) {
    tagCounts[item.grammarTag] = (tagCounts[item.grammarTag] || 0) + 1;
  }
  for (const tag of GRAMMAR_TAGS) {
    const count = tagCounts[tag] || 0;
    const status = count >= targetPerTag ? "OK" : count >= 20 ? "FAIR" : "LOW";
    console.log(`  ${status} [${String(count).padStart(3)}] ${tag}`);
  }
}

generate();
