import type { GetStaticPaths } from "astro";
import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from "astro:content";
import { load } from "cheerio";
import noop from "lodash/noop";
import sortBy from "lodash/sortBy";
import pluralize from "pluralize";

import {
  computeGuidelineTitle,
  computeProvisionTypeLabel,
  computeTermTitle,
  provisionSlugMap,
} from "./guidelines";

/**
 * Wraps a function call to silence its console.warn calls,
 * e.g. for astro collection lookups where failures are anticipated.
 */
export async function silenceWarnings<F extends (...args: any) => any>(
  f: F
): Promise<ReturnType<F>> {
  const oldWarn = console.warn;
  console.warn = noop;
  const result = await f();
  console.warn = oldWarn;
  return result;
}

/**
 * Assembles data for informative documentation of the specified guideline,
 * including relevant details from normative data e.g. child order and title overrides.
 */
export async function resolveInformativeGuideline(id: string) {
  const normativeGuideline = await getEntry("guidelines", id);
  if (!normativeGuideline) throw new Error(`Normative data not found for guideline: ${id}`);

  const informativeGuideline = await silenceWarnings(() => getEntry("informativeGuidelines", id));
  if (!informativeGuideline) return null;
  return {
    ...informativeGuideline,
    title: computeGuidelineTitle(normativeGuideline),
    normativeEntry: normativeGuideline,
  };
}
export type InformativeGuideline = NonNullable<
  Awaited<ReturnType<typeof resolveInformativeGuideline>>
>;

/**
 * Assembles data for informative documentation of the specified provision,
 * including relevant details from normative data e.g. child order and title overrides.
 */
export async function resolveInformativeProvision(id: string) {
  const normativeProvision = await getEntry("provisions", id);
  if (!normativeProvision) throw new Error(`Normative data not found for provision: ${id}`);

  const informativeProvision = await silenceWarnings(() => getEntry("informativeProvisions", id));
  if (!informativeProvision) return null;
  return {
    ...informativeProvision,
    title: computeGuidelineTitle(normativeProvision),
    normativeEntry: normativeProvision,
  };
}
export type InformativeProvision = NonNullable<
  Awaited<ReturnType<typeof resolveInformativeProvision>>
>;

/**
 * Returns a list of IDs of groups containing informative content,
 * in the same order presented in the normative guidelines document.
 */
export async function resolveInformativeGroups() {
  const groups: (CollectionEntry<"groups"> & { title: string })[] = [];
  const populatedGroupIds = (await getCollection("informativeGuidelines")).reduce((set, entry) => {
    set.add(entry.id.slice(0, entry.id.indexOf("/")));
    return set;
  }, new Set<string>());

  for (const { id } of await getCollection("groupOrder")) {
    if (!populatedGroupIds.has(id)) continue;
    const group = await getEntry("groups", id);
    if (!group) throw new Error(`Unresolvable group ID: ${id}`);
    groups.push({
      ...group,
      title: computeGuidelineTitle(group),
    });
  }
  return groups;
}

/**
 * Assembles data for informative documentation of guidelines under the specified group,
 * including relevant details from normative data e.g. child order and title overrides.
 */
export async function resolveInformativeGuidelines(groupId: string) {
  const group = await getEntry("groups", groupId);
  if (!group) throw new Error(`Normative data not found for group: ${groupId}`);

  const guidelines: InformativeGuideline[] = [];
  for (const guidelineSlug of group.data.children) {
    const informativeGuideline = await resolveInformativeGuideline(`${groupId}/${guidelineSlug}`);
    if (informativeGuideline) guidelines.push(informativeGuideline);
  }
  return guidelines;
}

/**
 * Assembles data for informative documentation of provisions under the specified guideline,
 * including relevant details from normative data e.g. child order and title overrides.
 */
export async function resolveInformativeProvisions(guidelineId: string) {
  const normativeGuideline = await getEntry("guidelines", guidelineId);
  if (!normativeGuideline)
    throw new Error(`Normative data not found for guideline: ${guidelineId}`);

  const provisions: InformativeProvision[] = [];
  for (const provisionSlug of normativeGuideline.data.children) {
    if (!provisionSlugMap[provisionSlug]) continue; // Inherit WCAG_PUBLISH behavior
    const informativeEntry = await resolveInformativeProvision(`${guidelineId}/${provisionSlug}`);
    if (informativeEntry) provisions.push(informativeEntry);
  }
  return provisions;
}

/** Formats informative and normative content together for pages in informative docs. */
export function incorporateNormativeContent(entry: InformativeGuideline | InformativeProvision) {
  if (!entry.rendered || !entry.normativeEntry.rendered)
    throw new Error(
      `Rendered HTML missing for ${entry.id}; check for Markdown parse failures earlier in log`
    );

  const $normative = load(entry.normativeEntry.rendered.html, null, false);
  $normative("summary").each((_, el) => {
    const $el = $normative(el);
    // Add child element to summaries to work with WAI excol styles
    if ($el.text() === $el.html()) $el.html(`<strong>${$el.text()}</strong>`);
  });
  if (entry.collection === "informativeGuidelines")
    return `<h2>Guideline</h2><div class="normative">${$normative.html()}</div>${entry.rendered.html}`;

  const $ = load(
    `<h2>${computeProvisionTypeLabel(entry.normativeEntry)} <span class="status-marker">${
      entry.normativeEntry.data.status
    }</span></h2><div class="normative">${$normative.html()}</div>${entry.rendered.html}`,
    null,
    false
  );
  const $inBrief = $("h2#in-brief").first().nextUntil("h2").addBack();
  if ($inBrief.length) $("h2").first().before($inBrief);
  return $.html();
}

/** Inverted map from every possible permutation of each term to its content entry. */
const termResolutions: Record<string, CollectionEntry<"terms">> = {};
for (const entry of await getCollection("terms")) {
  for (const key of [computeTermTitle(entry), ...(entry.data.synonyms || [])]) {
    termResolutions[key.toLowerCase()] = entry;
    // Support plurals the same way ReSpec does
    const alt = pluralize.isSingular(key) ? pluralize.plural(key) : pluralize.singular(key);
    termResolutions[alt.toLowerCase()] = entry;
  }
}

/**
 * Resolves a term, synonym, or plural to the originating term.
 * This is exposed for use by informative documentation logic;
 * it is generally unneeded in the normative document where ReSpec handles it.
 */
const resolveTerm = (term: string) => termResolutions[term.toLowerCase()] || null;

/**
 * Inner function that performs the actual work for processKeyTerms.
 * This version of the function supports an extra parameter for recursion.
 */
function _processKeyTerms(html: string, terms = new Set<CollectionEntry<"terms">>()) {
  const $ = load(html, null, false);
  $("a:not([href])").each((_, el) => {
    const $el = $(el);
    const text = $el.text().trim();
    const term = resolveTerm(text);
    if (term) {
      $el.attr("href", `#dfn-${term.id}`);
      if (!terms.has(term)) {
        terms.add(term);
        // Process nested term references when adding one to the set for the first time.
        // (If term.rendered is empty, it will be reported by the KeyTerms component.)
        for (const t of _processKeyTerms(term.rendered?.html || "", terms).terms) terms.add(t);
      }
    } else {
      console.warn(`Unable to resolve a glossary term for "${text}"`);
      $el.replaceWith($el.html()!);
    }
  });

  return {
    html: $.html(),
    terms: sortBy(Array.from(terms), (entry) => computeTermTitle(entry).toLowerCase()),
  };
}

/**
 * Processes <a>...</a> within rendered HTML into key terms,
 * adding hrefs and also returning the alphabetized list of terms.
 */
export const processKeyTerms = (html: string) => _processKeyTerms(html);

/**
 * Metadata for types of informative content related to provisions.
 */
export const informativeRelatedTypes = {
  actRules: {
    slug: "act-rules",
    title: "ACT Rules",
  },
  recommendedPractices: {
    slug: "recommended-practices",
    title: "Recommended Practices",
  },
  methods: {
    slug: "methods",
    title: "Methods",
  },
} satisfies Partial<Record<CollectionKey, { slug: string; title: string }>>;
export type InformativeRelatedCollection = keyof typeof informativeRelatedTypes;
export type InformativeCollection =
  | InformativeRelatedCollection
  | "informativeGuidelines"
  | "informativeProvisions";

export const technologies = ["documents", "mobile", "web"] as const;
export type Technology = (typeof technologies)[number];
export function assertTechnology(str: string): asserts str is Technology {
  if (!technologies.includes(str as Technology))
    throw new Error(`Invalid technology string: ${str}`);
}

/**
 * Determines technology label for related informative content based on entry ID (path/basename).
 */
export function detectTechnology(entry: CollectionEntry<InformativeRelatedCollection>) {
  const technology = entry.id.slice(0, entry.id.indexOf("/"));
  assertTechnology(technology);
  return technology;
}

/** Generates a getStaticPaths function for leaf pages for informative related collections. */
export const generateInformativeRelatedGetStaticPaths =
  (collectionName: InformativeRelatedCollection): GetStaticPaths =>
  async () =>
    (await getCollection(collectionName)).map((entry) => ({
      params: {
        slug: entry.id.slice(entry.id.indexOf("/") + 1),
        technology: detectTechnology(entry),
      },
    }));

/** Returns the specified collection with entries sorted by title for stable output. */
export const getSortedRelatedCollection = async (name: InformativeRelatedCollection) =>
  sortBy(await getCollection(name), (entry) => entry.data.title);

/**
 * Object hash mapping provision slugs to arrays of IDs for each informative relation type
 * (e.g. actRules, recommendedPractices, methods).
 * Used to reverse-map each provision to the other types of related informative entries,
 * whereas those related entries are where the mappings are defined in frontmatter.
 */
export const informativeProvisionSlugRelationMap: Record<
  string,
  Partial<Record<InformativeRelatedCollection, CollectionEntry<InformativeRelatedCollection>[]>>
> = {};
for (const key of Object.keys(informativeRelatedTypes)) {
  const type = key as InformativeRelatedCollection;
  for (const entry of await getSortedRelatedCollection(type)) {
    for (const provision of entry.data.provisions) {
      if (provision in informativeProvisionSlugRelationMap) {
        if (informativeProvisionSlugRelationMap[provision][type])
          informativeProvisionSlugRelationMap[provision][type].push(entry);
        else informativeProvisionSlugRelationMap[provision][type] = [entry];
      } else {
        informativeProvisionSlugRelationMap[provision] = { [type]: [entry] };
      }
    }
  }
}
