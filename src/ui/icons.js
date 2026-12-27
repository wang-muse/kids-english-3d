const shapes = {
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  play: '<path d="M5 4a2 2 0 0 1 3-1.7l13 8a2 2 0 0 1 0 3.4l-13 8A2 2 0 0 1 5 20Z" fill="currentColor" stroke="none"/>',
  gear: '<path d="M10 2h4l.7 2.4 2 .9 2.3-1.2 2.2 3.7-1.9 1.9v4.5l1.9 1.9-2.2 3.8-2.3-1.2-2 .9L14 22h-4l-.7-2.4-2-.9L5 20l-2.2-3.9 1.9-1.9V9.7L2.8 7.8 5 4l2.3 1.3 2-.9Z"/><circle cx="12" cy="12" r="3.3"/>',
  pad: '<path d="M8 5h8c3.4 0 4.6 2 5.2 5l1.1 6c.6 3.6-2.7 4.8-4.8 2.4L15.4 16H8.6l-2.1 2.4C4.4 20.8 1 19.6 1.7 16l1.1-6C3.4 7 4.6 5 8 5Z"/><path d="M6 10.6h4m-2-2v4m7-.8h.1m2.4-2.4h.1"/>',
  people:
    '<circle cx="9" cy="8" r="3.7"/><path d="M2 20c0-7.8 14-7.8 14 0M16 4.6c4 .3 4 6.4 0 6.8M18 14.8c2.6.7 4 2.3 4 5.2"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  shrink: '<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
  note: '<path d="M9 18V5l12-2v13M9 9l12-2"/><g fill="currentColor"><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/></g>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  next: '<path d="M5 4v16l11-8Z" fill="currentColor"/><path d="M19 4v16" stroke-width="3"/>',
  bag: '<rect x="4" y="6" width="16" height="15" rx="4"/><path d="M9 6V3h6v3m-7 14v-7h8v7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  up: '<path d="m5 15 7-7 7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
};
export function icon(button, name, label) {
  button.querySelector('svg')?.remove();
  button.insertAdjacentHTML(
    'afterbegin',
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">' +
      shapes[name] +
      '</svg>',
  );
  if (label) button.setAttribute('aria-label', label);
  button.title = button.getAttribute('aria-label') || '';
}
