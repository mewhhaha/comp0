import { useRef, type HTMLAttributes } from "react";
import { Button } from "@comp0/react";
import {
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  PlusIcon,
  MinusIcon,
  ViewfinderCircleIcon,
} from "@heroicons/react/16/solid";
import type { View } from "./data/lighthouse.js";

export const home = { yaw: 0.45, pitch: 0.35, zoom: 1 };

export function useOrbit(
  view: View,
  onChange: (view: View) => void,
  locked = false,
  placing = false,
) {
  const drag = useRef<{ id: number; x: number; y: number; view: View } | null>(null);
  function move(next: View) {
    onChange({
      ...next,
      pitch: Math.max(0.06, Math.min(1.2, next.pitch)),
      zoom: Math.max(0.7, Math.min(1.9, next.zoom)),
    });
  }

  const controls = [
    {
      label: "Rotate left",
      Icon: ArrowUturnLeftIcon,
      next: { ...view, yaw: view.yaw - 0.4 },
      key: "ArrowLeft",
    },
    {
      label: "Rotate right",
      Icon: ArrowUturnRightIcon,
      next: { ...view, yaw: view.yaw + 0.4 },
      key: "ArrowRight",
    },
    {
      label: "Tilt up",
      Icon: ChevronUpIcon,
      next: { ...view, pitch: view.pitch + 0.15 },
      key: "ArrowUp",
    },
    {
      label: "Tilt down",
      Icon: ChevronDownIcon,
      next: { ...view, pitch: view.pitch - 0.15 },
      key: "ArrowDown",
    },
    { label: "Zoom out", Icon: MinusIcon, next: { ...view, zoom: view.zoom - 0.2 }, key: "-" },
    { label: "Zoom in", Icon: PlusIcon, next: { ...view, zoom: view.zoom + 0.2 }, key: "+" },
    { label: "Reset view", Icon: ViewfinderCircleIcon, next: home, key: "Home" },
  ];
  const keyboard: Pick<HTMLAttributes<HTMLElement>, "tabIndex" | "onKeyDown"> = {
    tabIndex: 0,
    onKeyDown(event) {
      if (locked || placing || event.target !== event.currentTarget) return;
      const control = controls.find((item) => item.key === event.key);
      if (!control) return;
      event.preventDefault();
      move(control.next);
    },
  };
  const pointer: Pick<
    HTMLAttributes<HTMLElement>,
    "onPointerDown" | "onPointerMove" | "onLostPointerCapture"
  > = {
    onPointerDown(event) {
      if (locked || placing || !event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, view };
    },
    onPointerMove(event) {
      const start = drag.current;
      if (locked || placing || !start || start.id !== event.pointerId) return;
      const scale = Math.PI / event.currentTarget.clientWidth;
      move({
        ...start.view,
        yaw: start.view.yaw - (event.clientX - start.x) * scale,
        pitch: start.view.pitch + (event.clientY - start.y) * scale,
      });
    },
    onLostPointerCapture() {
      drag.current = null;
    },
  };
  const buttons = (
    <div className="flex flex-wrap justify-center gap-1">
      {controls.map(({ label, Icon, next }) => (
        <Button
          key={label}
          aria-label={label}
          title={label}
          disabled={locked}
          onClick={() => move(next)}
          className="grid size-8 sm:size-9 place-items-center rounded-lg border border-zinc-200 shadow-xs hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          <Icon className="size-4" />
        </Button>
      ))}
    </div>
  );
  return { keyboard, drag: pointer, buttons };
}
