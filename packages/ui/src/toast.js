// One short message at a time, shown by <ToastHost>. Any module can call showToast.
// `tone` is "good", "bad" or nothing. `action` is { label, run } for a message that can be taken back.
let listener = null;

export function showToast(text, { tone, action } = {}) {
  listener?.({ text, tone, action, id: Date.now() + Math.random() });
}

export function onToast(next) {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}
