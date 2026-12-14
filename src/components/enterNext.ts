import type { KeyboardEvent } from 'react';

/**
 * Enter in a number box moves to the next box of the same group (marked with
 * data-enter-group), in reading order, with its contents selected so typing replaces it.
 * On the last box Enter closes the phone keyboard so the answer below comes into view.
 */
export function enterToNext(e: KeyboardEvent<HTMLInputElement>) {
  if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
  const group = e.currentTarget.closest('[data-enter-group]');
  if (!group) return;
  e.preventDefault();
  const boxes = [...group.querySelectorAll<HTMLInputElement>('input:not([disabled])')];
  const next = boxes[boxes.indexOf(e.currentTarget) + 1];
  if (next) {
    next.focus();
    next.select();
  } else {
    e.currentTarget.blur();
  }
}

/** The phone keyboard's Enter key reads «التالي» except on the last box. */
export function enterHint(el: HTMLInputElement | null) {
  if (!el) return;
  const group = el.closest('[data-enter-group]');
  const boxes = group ? [...group.querySelectorAll('input')] : [];
  el.setAttribute('enterkeyhint', boxes.at(-1) === el ? 'done' : 'next');
}
