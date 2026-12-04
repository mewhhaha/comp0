import { useEffectEvent, useLayoutEffect, useRef, type FocusEvent } from "react";
import { type Collection, type CollectionItem } from "@comp0/core";
import { mayMoveFocus, useBusy } from "./busy.js";

type FocusRecord = {
  key: string;
  target: HTMLElement;
  candidates: string[];
};

/** Recover DOM focus, not just the roving Tab stop, after an item ceases to be reachable. */
export function useCollectionFocusRecovery<T extends CollectionItem>(
  collection: Collection<T>,
  focusItem: (key: string) => void,
) {
  const record = useRef<FocusRecord | null>(null);
  const busy = useBusy();
  const reachable = (item: T | undefined) =>
    Boolean(item?.element?.isConnected && !item.disabled && !item.element.closest("[hidden]"));
  const recover = useEffectEvent(() => {
    const last = record.current;
    if (!last || !mayMoveFocus(busy)) return;
    const current = collection.get(last.key);
    if (reachable(current) && last.target.isConnected) return;
    const document = last.target.ownerDocument;
    if (document.activeElement !== last.target && document.activeElement !== document.body) return;
    record.current = null;
    const key = [last.key, ...last.candidates].find((candidate) =>
      reachable(collection.get(candidate)),
    );
    if (key) focusItem(key);
    else {
      const first = collection.items().find(reachable);
      if (first) focusItem(first.key);
    }
  });
  useLayoutEffect(() => {
    let active = true;
    const unsubscribe = collection.subscribe(() => {
      queueMicrotask(() => {
        if (active) recover();
      });
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [collection]);

  return {
    onFocus(event: FocusEvent<HTMLElement>) {
      const target = event.target;
      const items = collection.items();
      const containing = items.filter((item) => item.element?.contains(target));
      const item = containing.at(-1);
      if (!item || !(target instanceof HTMLElement)) return;
      const index = items.indexOf(item);
      // For a collapsed/removed tree descendant prefer its ancestors; otherwise
      // preserve the user's position by trying the following then preceding rows.
      record.current = {
        key: item.key,
        target,
        candidates: [
          ...containing.slice(0, -1).reverse(),
          ...items.slice(index + 1),
          ...items.slice(0, index).reverse(),
        ].map((candidate) => candidate.key),
      };
    },
    onBlur(event: FocusEvent<HTMLElement>) {
      const next = event.relatedTarget;
      if (next && event.currentTarget.contains(next)) return;
      if (next && next !== event.currentTarget.ownerDocument.body) {
        record.current = null;
        return;
      }
      const last = record.current;
      // A blur to nowhere while a still-reachable item remains is intentional;
      // a disappearing or newly disabled item is handled by the registry update.
      queueMicrotask(() => {
        if (
          last &&
          record.current === last &&
          reachable(collection.get(last.key)) &&
          last.target.isConnected &&
          last.target.ownerDocument.activeElement !== last.target
        ) {
          record.current = null;
        }
      });
    },
  };
}
