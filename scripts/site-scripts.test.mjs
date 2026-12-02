import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The site scripts are CommonJS, run by Node in the Pages workflow. Their pure parts are tested here.
const require = createRequire(import.meta.url);
const { parsePlugins, validateMark, renderBlocks, MAX_PLUGINS } = require("./plugins-block.cjs");
const { checkMoreBlocks, fillShell, SITE_URL } = require("./site-check.cjs");

const MARK = '<rect x="2" y="2" width="28" height="28" rx="7" fill="currentColor"/>';

function entry(id, over = {}) {
    return {
        id,
        name: id.toUpperCase(),
        url: `https://example.github.io/${id}/`,
        tagline: `Tagline of ${id}`,
        color: { light: "#112233", dark: "#aabbcc" },
        mark: MARK,
        ...over,
    };
}

const file = (...plugins) => ({ plugins });
const SELF = entry("garmidian", { url: SITE_URL });

describe("parsePlugins", () => {
    it("returns the other plugins in file order and leaves this one out", () => {
        const out = parsePlugins(file(entry("a"), SELF, entry("b")), "test");
        expect(out.map((p) => p.id)).toEqual(["a", "b"]);
        expect(out[0]).toEqual({ id: "a", name: "A", url: "https://example.github.io/a/", tagline: "Tagline of a", color: { light: "#112233", dark: "#aabbcc" }, mark: MARK });
    });

    it.each([
        ["not an object", null, /"plugins" array/],
        ["no plugins array", {}, /"plugins" array/],
        ["empty list", file(), /1 to 24 plugins, found 0/],
        ["an entry that is not an object", file(SELF, null), /plugins\[1\] is not an object/],
        ["a missing name", file(SELF, entry("a", { name: "" })), /plugins\[1\]\.name must be a non-empty string/],
        ["a non-string tagline", file(SELF, entry("a", { tagline: 5 })), /tagline must be a non-empty string/],
        ["an http url", file(SELF, entry("a", { url: "http://x.y/" })), /must be an https URL/],
        ["a url with a quote", file(SELF, entry("a", { url: 'https://x.y/"' })), /must be an https URL/],
        ["a bad light colour", file(SELF, entry("a", { color: { light: "red", dark: "#aabbcc" } })), /color must be/],
        ["a missing colour", file(SELF, entry("a", { color: null })), /color must be/],
        ["a refused mark", file(SELF, entry("a", { mark: "<script/>" })), /mark is refused/],
        ["a duplicate id", file(SELF, entry("a"), entry("a")), /"a" appears twice/],
        ["no entry for this plugin", file(entry("a")), /no entry for "garmidian"/],
    ])("fails on %s, naming the source", (_name, data, message) => {
        expect(() => parsePlugins(data, "SRC")).toThrow(message);
        expect(() => parsePlugins(data, "SRC")).toThrow(/SRC/);
    });

    it("accepts MAX_PLUGINS entries and refuses one more", () => {
        const many = (n) => file(SELF, ...Array.from({ length: n - 1 }, (_, i) => entry(`p${i}`)));
        expect(parsePlugins(many(MAX_PLUGINS), "t")).toHaveLength(MAX_PLUGINS - 1);
        expect(() => parsePlugins(many(MAX_PLUGINS + 1), "t")).toThrow(/found 25/);
    });
});

describe("validateMark", () => {
    it.each([
        ["an svg element with an event handler", "<svg/onload=alert(1)>"],
        ["a closing svg followed by an img", "<rect/></svg><img/src=x/onerror=alert(1)>"],
        ["an anchor with an entity-encoded href", '<a href="java&#115;cript:x">'],
        ["a set element", '<set attributeName="href" to="x">'],
        ["a closing svg followed by a meta refresh", "</svg><meta http-equiv=refresh>"],
        ["an image with an href", '<image href="https://tracker">'],
        ["text between tags", "<rect/>hello<rect/>"],
        ["an href on an allowed element", '<path href="x" d="M0 0"/>'],
        ["an onload attribute on an allowed element", '<rect onload="x"/>'],
        ["an ampersand in a value", '<rect fill="a&amp;b"/>'],
        ["a single-quoted value", "<rect fill='red'/>"],
        ["an unclosed g", '<g transform="rotate(8)"><rect/>'],
        ["a stray closing g", "<rect/></g>"],
        ["a rect that is not self-closing", "<rect></rect>"],
        ["a style element", "<style>*{}</style>"],
        ["a script", "<script>x</script>"],
        ["an external url in a paint value", '<rect fill="url(https://tracker/x)"/>'],
        ["a url with a path", '<rect fill="url(#a/b)"/>'],
        ["a url inside a longer value", '<rect fill="red url(#a)"/>'],
        ["a comment", "<!-- x --><rect/>"],
    ])("refuses %s", (_name, mark) => {
        expect(validateMark(mark)).toEqual(expect.any(String));
    });

    it("refuses a mark over the length cap", () => {
        expect(validateMark(MARK.repeat(100))).toMatch(/longer than/);
    });

    it("accepts a reference to an id in the same mark", () => {
        expect(validateMark('<rect fill="url(#g1)"/>')).toBeNull();
    });

    it("accepts nested g elements and whitespace", () => {
        expect(validateMark(`\n  ${MARK}\n  <g transform="rotate(8 18 14.5)"><g><path d="M1 1h2" fill="none" stroke-width="2"/></g></g>`)).toBeNull();
    });

    it("accepts the marks in a copy of the author's plugins.json (scripts/fixtures)", () => {
        const data = JSON.parse(readFileSync(new URL("./fixtures/plugins.json", import.meta.url), "utf8"));
        expect(data.plugins.length).toBeGreaterThan(0);
        for (const p of data.plugins) expect(validateMark(p.mark), p.id).toBeNull();
    });
});

describe("the author blocks", () => {
    const plugins = parsePlugins(file(entry("a"), SELF, entry("b", { name: "B & C", tagline: "<x>" })), "t");
    const blocks = renderBlocks(plugins);
    const page = `<aside>${blocks.sidebar}<div class="explorer-foot"></div></aside>${blocks.row}`;

    it("renders both blocks with escaped text and both colours", () => {
        expect(blocks.sidebar).toContain("<b>B &amp; C</b><small>&lt;x&gt;</small>");
        expect(blocks.row).toContain('style="--c-light:#112233;--c-dark:#aabbcc"');
        expect(blocks.sidebar).not.toContain(SITE_URL);
    });

    it("finds nothing wrong with a page that carries them", () => {
        expect(checkMoreBlocks(page, plugins)).toEqual([]);
    });

    it("reports a plugin that is missing from both blocks", () => {
        const problems = checkMoreBlocks(page, [...plugins, entry("c")]);
        expect(problems).toEqual(expect.arrayContaining([expect.stringContaining("sidebar: 2 plugins"), expect.stringContaining("row: 2 plugins")]));
    });

    it("reports a changed colour", () => {
        const problems = checkMoreBlocks(page.replaceAll("#aabbcc", "#000000"), plugins);
        expect(problems).toEqual(expect.arrayContaining(["sidebar: A (a) is missing its colours", "row: B & C (b) is missing its colours"]));
    });

    it("reports a page without the blocks", () => {
        expect(checkMoreBlocks("<aside></aside>", plugins)).toHaveLength(2);
    });

    it("reports this plugin's own site among the entries", () => {
        const own = `<li><a class="sibling more-item" href="${SITE_URL}"></a></li></ul>`;
        const withSelf = page.replace(blocks.row, blocks.row.replace("</ul>", own));
        expect(checkMoreBlocks(withSelf, plugins)).toContain("row: lists this plugin's own site");
    });
});

describe("fillShell", () => {
    const shell = "<nav>{{more:sidebar}}</nav><!--shell:content-->{{more:row}}";
    const html = '<!--shell:top tab="T"-->body<!--shell:bottom-->';

    it("throws when the shell asks for the author blocks and none are given", () => {
        expect(() => fillShell(html, shell, "index.html")).toThrow(/no plugins were given/);
    });

    it("puts the blocks around the content", () => {
        const out = fillShell(html, shell, "index.html", { sidebar: "SIDE", row: "ROW" });
        expect(out).toBe("<nav>SIDE</nav>body" + "ROW");
    });

    it("leaves a page without shell placeholders alone", () => {
        expect(fillShell("<p>x</p>", shell, "index.html")).toBe("<p>x</p>");
    });
});
