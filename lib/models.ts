import raw from "@/data/models.json";
import compat from "@/messages/en/compat";
import { FAMILIES, FAMILY_ORDER, GROUPS, familyText } from "./families";
import { haystackOf, makeLookup, type FamilyWords, type IndexedModel, type Model, type ModelsPayload } from "./model-index";

export * from "./model-index";

const BRANDS: Record<string, string> = {
  "054c": "Sony",
  "057e": "Nintendo",
  "045e": "Microsoft",
  "2dc8": "8BitDo",
  "28de": "Valve",
  "0e6f": "PDP",
  "0f0d": "HORI",
  "0738": "Mad Catz",
  "07ff": "Mad Catz",
  "24c6": "PowerA",
  "20d6": "PowerA",
  "1532": "Razer",
  "1689": "Razer",
  "146b": "Nacon",
  "3285": "Nacon",
  "11c9": "Nacon",
  "1bad": "Harmonix",
  "0c12": "Zeroplus",
  "0079": "DragonRise",
  "046d": "Logitech",
  "0b05": "ASUS",
  "2c22": "Qanba",
  "0f30": "Qanba",
  "33dd": "ZUIKI",
  "31e3": "Wooting",
  "03f0": "HyperX",
  "17ef": "Lenovo",
  "1a86": "Lenovo",
  "3651": "CRKD",
  "0351": "CRKD",
  "044f": "Thrustmaster",
  "10f5": "Turtle Beach",
  "1430": "RedOctane",
  "3537": "GameSir",
  "37d7": "Flydigi",
  "4131": "LeadJoy",
  "04b4": "Flydigi",
  "0db0": "MSI",
  "1949": "Amazon",
  "0171": "Amazon",
  "18d1": "Google",
  "0955": "NVIDIA",
  "1038": "SteelSeries",
  "358a": "Backbone",
  "2e95": "SCUF",
  "294b": "Snakebyte",
  "1ee9": "ZOTAC",
  "2993": "TECNO",
  "2e24": "Hyperkin",
  "06a3": "Saitek",
  "056e": "Elecom",
  "2345": "Machenike",
  "3507": "ZENAIM",
  "366c": "ByoWave",
  "413d": "Black Shark",
  "0502": "Acer",
  "9886": "Astro",
  "38d2": "Void Gaming",
  "20bc": "BETOP",
  "2563": "ShanWan",
  "1b1c": "Corsair",
  "3250": "Atari",
  "0ca3": "Sega",
  "0d22": "MSI",
  "2f24": "EasySMX",
  "11c1": "EasySMX",
  "1dd8": "Buffalo",
  "0411": "Buffalo",
  "0428": "Gravis",
  "047d": "Gravis",
  "1c59": "Retro Games",
  "1c5a": "Capcom",
  "1c5b": "Capcom",
  "0ae4": "Taito",
  "289b": "raphnet",
  "2836": "OUYA",
  "07b5": "Thrustmaster",
  "0e6a": "Atari",
  "1d79": "Mayflash",
  "0e8f": "GreenAsia",
};

const groupRank = new Map(GROUPS.map((g, i) => [g.id, i]));
const familyRank = new Map(FAMILY_ORDER.map((f, i) => [f, i]));

/** The rows of models.json with what the list sorts and searches by, in the list's order. */
export function indexModels(raw: Model[]): IndexedModel[] {
  return raw
    .map((m) => {
      const family = FAMILIES[m.family] ?? FAMILIES.Other;
      // English names only: the list is searched by model names, which are English anyway.
      const text = familyText(compat.families, family.id);
      const brand = m.brand ?? BRANDS[m.vendor] ?? null;
      const id = `${m.vendor}:${m.product}`;
      return {
        ...m,
        id,
        key: m.alias_of || m.same_ids_as ? `${id}:${m.name}` : id,
        brand,
        group: family.group,
        order: 0,
        haystack: haystackOf({ ...m, brand }, [text.label, text.short, family.id]),
      };
    })
    .sort(
      (a, b) =>
        (groupRank.get(a.group) ?? 99) - (groupRank.get(b.group) ?? 99) ||
        (familyRank.get(a.family) ?? 99) - (familyRank.get(b.family) ?? 99) ||
        a.name.localeCompare(b.name),
    )
    .map((m, i) => ({ ...m, order: i }));
}

/** Every model, for server components. Client components fetch the same list from /models.json. */
export const MODELS: IndexedModel[] = indexModels(raw as Model[]);

/**
 * The list as /models.json sends it: the rows without their search text, which is most of the
 * weight, and the family words to rebuild it in the browser with haystackOf().
 */
export function modelsPayload(): ModelsPayload {
  const words: Record<string, FamilyWords> = {};
  for (const m of MODELS) {
    const family = FAMILIES[m.family] ?? FAMILIES.Other;
    const text = familyText(compat.families, family.id);
    words[m.family] ??= [text.label, text.short, family.id];
  }
  return { words, models: MODELS.map((m) => ({ ...m, haystack: "" })) };
}

export const lookup = makeLookup(MODELS);
