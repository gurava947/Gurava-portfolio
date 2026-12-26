import { useEffect, useRef, useState } from "react";

const LIMIT = 50;
// Changes closer together than this are one step: dragging a slider undoes in one go.
const SAME_CHANGE_MS = 700;

export function useDesignHistory(design, applyDesign) {
  const [{ past, future }, setHistory] = useState({ past: [], future: [] });
  const changedAt = useRef(0);
  const travelling = useRef(false);
  // The object is new on every render, so its text says whether anything changed.
  const key = JSON.stringify(design);
  const previous = useRef({ design, key });

  useEffect(() => {
    const before = previous.current;
    previous.current = { design, key };
    if (before.key === key) return;
    if (travelling.current) {
      travelling.current = false;
      changedAt.current = 0;
      return;
    }
    const now = Date.now();
    const sameChange = now - changedAt.current < SAME_CHANGE_MS;
    changedAt.current = now;
    setHistory((history) => ({
      past: sameChange && history.past.length ? history.past : [...history.past, before.design].slice(-LIMIT),
      future: [],
    }));
  }, [design, key]);

  const travel = (target, nextHistory) => {
    if (!target) return;
    travelling.current = true;
    setHistory(nextHistory);
    applyDesign(target);
  };

  return {
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    undo: () => travel(past.at(-1), { past: past.slice(0, -1), future: [design, ...future] }),
    redo: () => travel(future[0], { past: [...past, design], future: future.slice(1) }),
  };
}
