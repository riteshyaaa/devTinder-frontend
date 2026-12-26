import { useRef, useState } from "react";

// Show the latest tap immediately. Serialize writes per item so a slow
// response cannot overwrite a newer choice or block another item.
export default function usePendingToggle() {
  const writes = useRef(new Map());
  const [pending, setPending] = useState(new Map());

  async function toggle(key, saved, save, onError) {
    const queue = writes.current;
    const running = queue.has(key);
    queue.set(key, !(queue.get(key) ?? saved));
    setPending(new Map(queue));
    if (running) return;

    try {
      while (queue.has(key)) {
        const desired = queue.get(key);
        try {
          await save(desired);
        } catch (error) {
          if (queue.get(key) === desired) onError(error);
        }
        if (queue.get(key) === desired) break;
      }
    } finally {
      queue.delete(key);
      setPending(new Map(queue));
    }
  }

  return { pending, toggle };
}
