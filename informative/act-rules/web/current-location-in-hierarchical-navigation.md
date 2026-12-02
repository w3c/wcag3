---
title: Current location in hierarchical navigation
provisions:
  - current-location-in-hierarchical-navigation.md
---

The user's current location within a hierarchy of pages or content in the product is identified visually and programmatically, so that users can understand where they are within the hierarchy.

## Applicability

This rule applies to pages/views that have a defined position within a hierarchy of pages or content in the product.

## Expectation 1

The user's current location within the hierarchy can be identified visually.

Note:
The current location does not necessarily need to be visually distinguished through a different visual style. It may be identifiable through the structure or conventional presentation of the navigation component. For example, the last item in a breadcrumb may identify the current page even when it has the same visual styling as the preceding items.

## Expectation 2

The user's current location within the hierarchy is programmatically identified.

## Assumptions
* A hierarchy of pages or content is an organization of locations within a product through parent-child relationships.
* The current location may represent a page, section, or other location within the product.
* The hierarchy may be represented through one or more navigation mechanisms, such as breadcrumbs, hierarchical navigation menus, or navigation trees.
* The current location does not need to reflect the navigation path used to reach the page or view.
* The visual and programmatic identification may be provided by the same or different mechanisms.

## Examples

### Passed example 1

The breadcrumb visually identifies the current page and programmatically exposes it as the current page.

```
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Documentation</a></li>
    <li><a href="/guides">Guides</a></li>
    <li><span aria-current="page" class="current" style="font-weight: bold">Installation</span></li>
  </ol>
</nav>
```

### Passed example 2

The last item in the breadcrumb represents the current page. All items have the same visual styling, but the position of the last item in the breadcrumb makes the current location visually identifiable. The current page is also programmatically identified.

```
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Documentation</a></li>
    <li><a href="/guides">Guides</a></li>
    <li><a aria-current="page">Installation</a></li>
  </ol>
</nav>
```

### Passed example 3

The hierarchical navigation tree visually identifies the current section and programmatically exposes it as the current location.

```
<nav aria-label="Documentation">
  <ul>
    <li>
      <a href="/guides">Guides</a>
      <ul>
        <li>
          <a href="/guides/setup">Setup</a>
          <ul>
            <li>
              <a href="/guides/setup/installation" aria-current="page" class="current" style="font-weight: bold">Installation</a>
            </li>
          </ul>
        </li>
      </ul>
    </li>
  </ul>
</nav>
```

### Passed example 4

A breadcrumb identifies the current page and its position within the hierarchy, but does not include every intermediate level. The information presented is sufficient to provide a meaningful understanding of the current location.

```
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/history">History & Milestones</a></li>
    <li>
      <span aria-current="page">The Chronicle</span>
    </li>
  </ol>
</nav>
```

### Passed example 5

A product page belongs to the hierarchy Home > Products > Men's Clothing > Trousers. The page can also be reached through search results or recommended products. Its breadcrumb consistently identifies its position within the product hierarchy, regardless of how the user reached it.

```
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/products">Products</a></li>
    <li><a href="/products/mens-clothing">Men's Clothing</a></li>
    <li><a href="/products/mens-clothing/trousers">Trousers</a></li>
    <li>
      <span aria-current="page">Classic Chinos</span>
    </li>
  </ol>
</nav>
```

### Failed example 1

The page belongs to a hierarchy of pages, but no information identifies its position relative to its parent or other locations in the hierarchy.

```
<h1>Billing Information</h1>
<form>...</form>
```

### Failed example 2

The page is part of a website with hierarchical content, the navigation links visually indicate the current location through their presentation, but their hierarchical relationships are not programmatically determinable.

```
<a href="/guides">Guides</a>
<a href="/guides/setup">Setup</a>
<a href="/guides/setup/installation" class="current>Installation</a>
```

### Failed example 3

The page is part of a website with hierarchical content, the breadcrumb is programmatically determinable but is visually not available.

```
<nav aria-label="Documentation" style="position: absolute; left:-9999px">
  <ul>
    <li>
      <a href="/guides">Guides</a>
      <ul>
        <li>
          <a href="/guides/setup">Setup</a>
          <ul>
            <li>
              <a href="/guides/setup/installation" aria-current="page" class="current">Installation</a>
            </li>
          </ul>
        </li>
      </ul>
    </li>
  </ul>
</nav>
```

### Inapplicable example 1

A website uses a flat navigation menu in which all locations are at the same hierarchical level. There are no parent-child relationships between locations.

### Inapplicable example 2

A standalone landing page has no hierarchical navigation structure. The page does not belong to a hierarchy of locations within the product.

### Inapplicable example 3

A shopping cart page is not part of the product's hierarchy of pages or content. Although the product has hierarchical navigation elsewhere, the shopping cart has no defined position within that hierarchy.
