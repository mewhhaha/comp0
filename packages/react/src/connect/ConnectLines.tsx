import { useLayoutEffect, useState, type ComponentProps } from "react";
import { composeRefs } from "@comp0/core";
import { connectPortKey, useConnectContext } from "./connect-shared.js";

function pointAt(element: HTMLElement, edge: "left" | "right", matrix: DOMMatrix) {
  const box = element.getBoundingClientRect();
  return new DOMPoint(box[edge], box.top + box.height / 2).matrixTransform(matrix);
}

function wire(start: DOMPoint, end: DOMPoint) {
  const bend = Math.abs(end.x - start.x) / 2;
  return `M ${start.x} ${start.y} C ${start.x + bend} ${start.y}, ${end.x - bend} ${end.y}, ${end.x} ${end.y}`;
}

export type ConnectLinesProps = Omit<ComponentProps<"svg">, "children">;

export function ConnectLines({ ref, ...props }: ConnectLinesProps) {
  const { connections, ports, portCollection, element, drag } = useConnectContext("ConnectLines");
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  const [paths, setPaths] = useState<{ from: string; to: string; d: string }[]>([]);

  const [preview, setPreview] = useState<{ d: string; tip: DOMPoint | null } | null>(null);

  useLayoutEffect(() => {
    if (!element || !svg) return;
    const window = element.ownerDocument.defaultView!;
    let frame = 0;
    let layoutChanged = true;
    function measure() {
      frame = 0;
      const matrix = svg!.getScreenCTM()?.inverse();
      if (!matrix) return;
      const active = drag.get();
      if (active) {
        const start = pointAt(active.output.element, "right", matrix);
        const end = active.target
          ? pointAt(active.target.anchor, "left", matrix)
          : new DOMPoint(active.x, active.y).matrixTransform(matrix);
        setPreview({ d: wire(start, end), tip: active.target ? null : end });
      } else {
        setPreview(null);
      }
      // Moving the free end doesn't require remeasuring the committed wires.
      if (!layoutChanged) return;
      layoutChanged = false;
      const next = connections.flatMap(({ from, to }) => {
        const output = portCollection.get(connectPortKey("output", from));
        const input = portCollection.get(connectPortKey("input", to));
        if (!output || !input) return [];
        const start = pointAt(output.element, "right", matrix);
        const end = pointAt(input.anchor, "left", matrix);
        return [{ from, to, d: wire(start, end) }];
      });
      setPaths((previous) => {
        if (
          previous.length === next.length &&
          previous.every(
            (path, index) =>
              path.from === next[index]!.from &&
              path.to === next[index]!.to &&
              path.d === next[index]!.d,
          )
        )
          return previous;
        return next;
      });
    }
    function scheduleFrame() {
      if (!frame) frame = window.requestAnimationFrame(measure);
    }
    const unsubscribe = drag.subscribe(scheduleFrame);
    function schedule() {
      layoutChanged = true;
      scheduleFrame();
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    for (const port of ports) {
      resize.observe(port.element);
      resize.observe(port.anchor);
    }
    const mutation = new MutationObserver((records) => {
      if (records.some((record) => !svg.contains(record.target))) schedule();
    });
    mutation.observe(element, {
      subtree: true,
      attributes: true,
      childList: true,
      characterData: true,
    });
    window.addEventListener("resize", schedule);
    element.ownerDocument.addEventListener("scroll", schedule, true);
    schedule();
    return () => {
      unsubscribe();
      resize.disconnect();
      mutation.disconnect();
      window.removeEventListener("resize", schedule);
      element.ownerDocument.removeEventListener("scroll", schedule, true);
      window.cancelAnimationFrame(frame);
    };
  }, [connections, ports, portCollection, element, svg, drag]);

  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      data-comp0="connect-lines"
      {...props}
      ref={composeRefs(ref, setSvg)}
      aria-hidden="true"
      focusable="false"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "visible",
        ...props.style,
        pointerEvents: "none",
      }}
    >
      {paths.map((path) => (
        <path key={path.to} data-from={path.from} data-to={path.to} d={path.d} />
      ))}
      {preview && (
        <path data-preview="" d={preview.d} strokeDasharray="5 5" strokeLinecap="round" />
      )}
      {preview?.tip && (
        <circle data-preview="" cx={preview.tip.x} cy={preview.tip.y} r={4} fill="currentColor" />
      )}
    </svg>
  );
}
