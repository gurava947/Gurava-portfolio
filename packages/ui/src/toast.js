// One short message at a time, shown by <ToastHost>. Any module can call showToast.
let listener = null;

export function showToast(text) {
  listener?.({ text, id: Date.now() + Math.random() });
}

export function onToast(next) {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}
