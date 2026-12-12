import { useId, useLayoutEffect, useRef, useState } from "react";
import {
  Button,
  ImageReview,
  ImageReviewComment,
  ImageReviewMarker,
  ImageReviewPreview,
  ImageReviewSurface,
  Status,
} from "@comp0/react";
import {
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  PlusIcon,
  MinusIcon,
  ViewfinderCircleIcon,
  MapPinIcon,
} from "@heroicons/react/16/solid";
import { scene, type Point, type View } from "../data/lighthouse.js";
import { Portraits } from "../portraits.js";

type Anchor = { point: Point; part: string; view: View };
type Note = Anchor & { id: string; author: string; text: string };

const home = { yaw: 0.45, pitch: 0.35, zoom: 1 };
const initial = scene(home);
const notes: Note[] = [
  {
    id: "light",
    author: "Maya",
    text: "Can we give the lantern a warmer glow?",
    view: home,
    ...initial.pick(0.47, 0.175)!,
  },
  {
    id: "house",
    author: "Jon",
    text: "Match the cottage roof to the tower stripes.",
    view: home,
    ...initial.pick(0.56, 0.66)!,
  },
];

export function Example() {
  const hint = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; view: View } | null>(null);
  const [view, setView] = useState(home);
  const [comments, setComments] = useState(notes);
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Anchor>();
  const [message, setMessage] = useState("");
  const model = scene(view);

  useLayoutEffect(() => {
    if (canvas.current) model.draw(canvas.current);
  }, [model]);

  function move(next: View) {
    setSelected(null);
    setView({
      ...next,
      pitch: Math.max(0.06, Math.min(1.2, next.pitch)),
      zoom: Math.max(0.7, Math.min(1.9, next.zoom)),
    });
  }

  function cancel() {
    setAdding(false);
    setDraft(undefined);
    setMessage("");
    add.current?.focus();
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
  let help = "Drag or use the arrow keys to orbit. Choose a note to return to its view.";
  if (adding) help = "Click the model or move with the arrow keys and press Enter. Esc cancels.";
  if (draft) help = "Write a note for this spot or press Esc to cancel.";

  return (
    <ImageReview
      as="div"
      className="grid w-full gap-3 text-sm"
      value={selected}
      onChange={(id) => {
        const note = comments.find((item) => item.id === id);
        if (note) setView(note.view);
        setSelected(id);
        setAdding(false);
        setMessage("");
      }}
      mode={adding ? "point" : undefined}
      onCreate={({ x, y }) => {
        const hit = model.pick(x, y);
        if (!hit) {
          setMessage("Choose a spot on the island or the water.");
          return;
        }
        setMessage("");
        setDraft({ point: hit.point, part: hit.part, view });
        setAdding(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && (adding || draft)) cancel();
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <strong className="font-semibold">Harbour Lights</strong>
          <Portraits names={comments.map((item) => item.author)} />
        </div>
        <Button
          ref={add}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          onClick={() => {
            if (adding || draft) {
              cancel();
              return;
            }
            setSelected(null);
            setAdding(true);
            setMessage("");
            surface.current?.focus();
          }}
        >
          <MapPinIcon className="size-4" />
          {adding || draft ? "Cancel" : "Add pin"}
        </Button>
      </div>
      <ImageReviewSurface
        ref={surface}
        aria-label="Lighthouse model"
        aria-describedby={hint}
        tabIndex={0}
        getPositionText={({ x, y }) =>
          `${model.pick(x, y)?.part ?? "Background"}, ${Math.round(x * 100)}% across, ${Math.round(y * 100)}% down`
        }
        className="relative touch-none rounded-xl bg-linear-to-b from-sky-100 to-teal-50 outline-offset-2 select-none dark:from-slate-800 dark:to-cyan-950"
        onKeyDown={(event) => {
          if (adding || draft || event.target !== event.currentTarget) return;
          const control = controls.find((item) => item.key === event.key);
          if (!control) return;
          event.preventDefault();
          move(control.next);
        }}
      >
        <canvas
          ref={canvas}
          aria-label="A red and cream lighthouse, cottage and pines on a rocky island in turquoise water"
          width={960}
          height={600}
          data-adding={adding || undefined}
          className="block w-full cursor-grab rounded-xl drop-shadow-xl active:cursor-grabbing data-adding:cursor-crosshair"
          onPointerDown={(event) => {
            if (adding || draft || !event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, view };
          }}
          onPointerMove={(event) => {
            const start = drag.current;
            if (!start || start.id !== event.pointerId) return;
            const scale = Math.PI / event.currentTarget.clientWidth;
            move({
              ...start.view,
              yaw: start.view.yaw - (event.clientX - start.x) * scale,
              pitch: start.view.pitch + (event.clientY - start.y) * scale,
            });
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        />
        {comments.map((note) => {
          const annotation = model.marker(note.point);
          if (!annotation || draft) return null;
          return (
            <ImageReviewMarker
              key={note.id}
              value={note.id}
              annotation={annotation}
              aria-label={`${note.author} on ${note.part}`}
              className="absolute top-(--comp0-image-review-y) left-(--comp0-image-review-x) grid -translate-1/2 place-items-center rounded-full shadow-lg outline-offset-4 hover:z-10 focus-visible:z-10 data-selected:z-10 data-selected:ring-4 data-selected:ring-teal-700"
            >
              <Portraits names={[note.author]} size={30} />
            </ImageReviewMarker>
          );
        })}
        <ImageReviewPreview
          annotation={draft && model.marker(draft.point)}
          className="pointer-events-none absolute top-(--comp0-image-review-y) left-(--comp0-image-review-x) grid -translate-1/2 place-items-center rounded-full ring-4 ring-teal-700"
        >
          <Portraits names={["You"]} size={28} />
        </ImageReviewPreview>
      </ImageReviewSurface>
      <div className="flex flex-wrap justify-center gap-1">
        {controls.map(({ label, Icon, next }) => (
          <Button
            key={label}
            aria-label={label}
            title={label}
            disabled={!!draft}
            onClick={() => move(next)}
            className="grid size-9 place-items-center rounded-lg border border-zinc-200 shadow-xs hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Icon className="size-4" />
          </Button>
        ))}
      </div>
      <p id={hint} className="text-center text-xs text-zinc-600 dark:text-zinc-300">
        {help}
      </p>
      <Status className="text-center empty:sr-only">{message}</Status>
      {draft && (
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const text = String(new FormData(event.currentTarget).get("note")).trim();
            if (!text) return;
            const id = `pin-${comments.length}`;
            setComments([...comments, { ...draft, id, author: "You", text }]);
            setSelected(id);
            cancel();
            setMessage(`Note saved on ${draft.part}.`);
          }}
        >
          <label htmlFor={hint + "-note"} className="font-medium">
            Note on {draft.part}
          </label>
          <div className="flex gap-2">
            <input
              id={hint + "-note"}
              name="note"
              ref={(input) => {
                input?.focus();
              }}
              required
              pattern=".*\S.*"
              className="min-w-0 flex-1 rounded-lg border border-zinc-300 px-3 text-base dark:border-zinc-700"
            />
            <Button
              type="submit"
              className="rounded-lg bg-teal-700 px-3 py-2 font-medium text-white"
            >
              Save note
            </Button>
          </div>
        </form>
      )}
      <ul aria-label="Model notes" className="grid gap-2">
        {comments.map((note) => (
          <li key={note.id}>
            <ImageReviewComment
              value={note.id}
              disabled={!!draft}
              className="flex w-full items-center gap-3 rounded-xl border border-zinc-200 p-3 text-left hover:bg-zinc-50 data-selected:border-teal-700 data-selected:bg-teal-50 dark:border-zinc-800 dark:hover:bg-zinc-900 dark:data-selected:border-teal-400 dark:data-selected:bg-teal-950"
            >
              <Portraits names={[note.author]} size={32} />
              <span className="grid gap-0.5 wrap-anywhere">
                <span className="text-xs text-zinc-600 dark:text-zinc-300">
                  {note.author} · {note.part}
                </span>
                {note.text}
              </span>
            </ImageReviewComment>
          </li>
        ))}
      </ul>
    </ImageReview>
  );
}
