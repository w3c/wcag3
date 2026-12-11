---
title: Overflowed content can be viewed by keyboard
provisions:
  - keyboard-viewable
status: developing
---

This rule checks that overflowed content can be viewed using only the keyboard interface.

## Applicability

This rule applies to any page/view with content that overflows its viewport.

## Expectation

The overflowed content can be viewed using only the keyboard interface.

## Examples

### Passed example 1

A page with lengthy content can be scrolled by keyboard.

### Failed example 1

A custom scrolling region cannot be scrolled by keyboard.

### Failed example 2

Native keyboard commands for scrolling are hijacked.
