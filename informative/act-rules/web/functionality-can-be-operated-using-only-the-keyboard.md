---
title: Functionality can be operated using only the keyboard
provisions:
  - keyboard-operable
status: developing
---

This rule checks that available functionality can be operated using only the keyboard interface, unless a different input modality is essential.

## Applicability

This rule applies to any page/view with available functionality.

## Expectation

The available functionality can be operated using only the keyboard interface, or a different input modality is essential to the functionality.

## Examples

### Passed example 1

A spin button where the increment and decrement buttons are not keyboard focusable, but the text field accepts focus and text entry.

### Passed example 2

A singing game where voice input is essential.

### Passed example 3

A drawing app where pointer input is essential.

### Failed example 1

A number input that has no direct entry and only provides increment and decrement buttons that are not keyboard focusable.
