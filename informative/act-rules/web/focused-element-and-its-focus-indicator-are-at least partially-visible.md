---
title: Focused element and its focus indicator are at least partially visible
provisions:
  - keyboard-focus-visible
---

## Rule Mapping

This is an Atomic rule to test the WCAG 3 provision Focus not obscured (core requirement), in guideline 2.3.1 Keyboard focus appearance.

## Description

This rule checks that an element that receives keyboard focus, and its focus indicator, are at least partially visible.

## Applicability

This rule applies to any HTML or SVG element that is not inert and for which all the following are true:

- the element is rendered; and
- the element is part of the sequential focus navigation order of the document, either because it is natively focusable or because of its tabindex attribute value (that is, it is not -1).

## Expectation

When the test target receives keyboard focus, at least part of the test target and at least part of its focus indicator are within the viewport and are not covered by other content, enough for someone to locate the focused element.

## Background

Sticky headers, sticky footers, banners, and chat widgets can sit on top of the element that has keyboard focus. Keyboard users then cannot see which element is focused, because the element or its focus indicator is covered, and may think the page has stopped responding.

The browser usually scrolls a focused element into view, but it does not know about fixed or sticky content on top of the page. CSS scroll-padding and scroll-margin tell the browser how much space to leave.

This rule uses "rendered" and not "visible" in its applicability. The common definition of visible would treat an element that is completely covered by an opaque layer as not visible. Such an element would be inapplicable, when it is the failure this rule exists to find.

## Assumptions

- This rule assumes that the content covering the test target is created by the author, and not by the user agent or operating system, such as a browser toolbar or on-screen keyboard.
- This rule assumes the test is done at a viewport size and zoom level the tester has chosen. The result can differ at other viewport sizes, so a tester can repeat the test at other sizes.
- This rule assumes that "enough for someone to locate the focused element", from the editor's note of the provision, means that a small overlap passes. A tester judges whether the visible part is enough. If the tester cannot decide, the outcome is `cantTell`.
- This rule assumes that if the user can move the covering content, only its initial position is tested.
- This rule assumes that the test target has a focus indicator. Whether an element has an indicator at all is tested by other rules.

## Accessibility Support

- Browsers differ in how far they scroll a focused element into view, and in how they treat scroll-padding. The outcome depends on the rendering in the browser being tested.
- Partly transparent overlays can leave the element perceivable. In those cases the tester decides whether any part can still be perceived.
- The focus indicator can be drawn outside the element, for example with outline-offset, so it can be covered when the element is not, or the reverse.

## Other Resources
- WCAG 3: Focus not obscured (proposed, in guideline 2.3.1 Keyboard focus appearance)

## Accessibility Requirements Mapping
- Focus not obscured (WCAG 3 core requirement, proposed)
    - Required for conformance to WCAG 3, once adopted.
    - Outcome mapping:
      - Any `failed` outcomes: provision is not satisfied
      - All `passed` outcomes: provision needs further testing
      - An `inapplicable` outcome: provision needs further testing

## Input Aspects
The following aspects are required in using this rule.

- DOM Tree
- CSS Styling
- Visual rendering, including scroll position and the viewport size

## Examples

All examples are tested by pressing the Tab key until the test target has keyboard focus, in a viewport that is shorter than the page.

## Passed

### Passed Example 1

This link has keyboard focus below a fixed header, because scroll-padding-top on html leaves room for the header.

```html
<style>
  header { background: #fff; height: 4rem; left: 0; position: fixed; right: 0; top: 0; }
  html { scroll-padding-top: 4rem; }
  main { padding-top: 4rem; }
</style>
<header>Site name</header>
<main>
  <p style="height: 200vh">Long content</p>
  <a href="/contact">Contact</a>
</main>
```

### Passed Example 2

This link is next to a fixed navigation. The main content has a left margin the same width as the navigation, so the navigation does not overlap it.

```html
<style>
  main { margin-left: 12rem; }
  nav { background: #eee; bottom: 0; left: 0; position: fixed; top: 0; width: 12rem; }
</style>
<nav><a href="/home">Home</a></nav>
<main><a href="/news">News</a></main>
```

### Passed Example 3

This button is partly covered by a fixed footer. The top half of the button is not covered, so at least part of it is visible.

```html
<style>
  button { bottom: 2rem; height: 2rem; position: fixed; }
  footer { background: #fff; bottom: 0; height: 3rem; left: 0; position: fixed; right: 0; z-index: 1; }
</style>
<button type="button">Chat</button>
<footer>Footer text</footer>
```

## Failed

### Failed Example 1

This link is at the top of the page. The page is not scrolled, so the browser does not scroll it into view, and it is entirely covered by a fixed header.

```html
<style>
  header { background: #fff; height: 4rem; left: 0; position: fixed; right: 0; top: 0; }
  main { margin: 0; }
</style>
<main><a href="/contact">Contact</a></main>
<header>Site name</header>
```

### Failed Example 2

This button is entirely covered by an opaque panel that stays open, placed on top of it with absolute positioning.

```html
<style>
  .panel { background: #fff; height: 4rem; left: 0; position: absolute; top: 0; width: 100%; }
  .stage { height: 4rem; position: relative; width: 12rem; }
</style>
<div class="stage">
  <button type="button">Reply</button>
  <div class="panel">Help panel</div>
</div>
```

## Inapplicable

### Inapplicable Example 1

This paragraph is not part of the sequential focus navigation order.

```html
<p>Orders placed before noon ship the same day.</p>
```

### Inapplicable Example 2

This link is not in the sequential focus navigation order because of `tabindex="-1"`.

```html
<a href="/contact" tabindex="-1">Contact</a>
```

### Inapplicable Example 3

This button is disabled, so it cannot receive keyboard focus.

```html
<button disabled type="button">Submit</button>
```

### Inapplicable Example 4

This button is not rendered.

```html
<button hidden type="button">Open menu</button>
```

### Inapplicable Example 5

This button is inert because of the inert attribute on its ancestor.

```html
<div inert>
  <button type="button">Continue</button>
</div>
```

## Rule Versions

Latest version, 16 December 2026 - Initial draft

## Implementations

This section is not part of the official rule. It is populated dynamically and not accounted for in the change history or the last modified date.

No implementations reported yet.

Rule Identifier: TBD

Date: 16 December 2026
