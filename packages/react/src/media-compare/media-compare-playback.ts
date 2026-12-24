import { type ValueStore } from "../internal/value-store.js";
import {
  audibleShare,
  type MediaCompareBalance,
  type MediaCompareSide,
} from "./media-compare-model.js";

export type PlaybackState = {
  /** Length of the longer version in seconds, or 0 until every version can be played. */
  duration: number;
  time: number;
  playing: boolean;
};

export const idlePlayback: PlaybackState = { duration: 0, time: 0, playing: false };

/** Beyond this many seconds apart a version jumps; closer than that it speeds up or slows down. */
const jumpDrift = 0.3;
/** Differences too small to hear or see. Correcting them would only add artifacts. */
const ignoredDrift = 0.015;
const endMargin = 0.05;

function lengthOf(element: HTMLMediaElement) {
  return Number.isFinite(element.duration) && element.duration > 0 ? element.duration : 0;
}

/** Whether the element now plays at this volume. */
function trySetVolume(element: HTMLMediaElement, volume: number) {
  const matches = () => Math.abs(element.volume - volume) < 0.001;
  if (!matches()) element.volume = volume;
  return matches();
}

/**
 * Keeps the media elements of both versions on one clock. The longer one leads: it sets the
 * reported time and duration, and the other is held to it. Playing, pausing or seeking either
 * element (native controls, media keys) moves both.
 */
export function createPlayback(state: ValueStore<PlaybackState>) {
  const media = new Map<MediaCompareSide, HTMLMediaElement>();
  // WebKit keeps reporting the previous currentTime until a seek finishes, so a requested time
  // stands in for it. It also tells our own seeks from the user's.
  const targets = new Map<HTMLMediaElement, number>();
  const stalled = new Set<HTMLMediaElement>();
  const held = new Set<HTMLMediaElement>();
  const silenced = new Set<HTMLMediaElement>();
  let balance: MediaCompareBalance = { mode: "wipe", position: 50, shown: "after" };
  let frame = 0;

  const timeOf = (element: HTMLMediaElement) => targets.get(element) ?? element.currentTime;
  const elements = () => [...media.values()].filter((element) => !element.error);

  function leader() {
    const before = media.get("before");
    const after = media.get("after");
    if (!before || before.error) return after;
    if (!after || after.error) return before;
    return lengthOf(after) > lengthOf(before) ? after : before;
  }

  function update(change: Partial<PlaybackState>) {
    const current = state.get();
    const next = { ...current, ...change };
    if (
      next.duration === current.duration &&
      next.time === current.time &&
      next.playing === current.playing
    )
      return;
    state.set(next);
  }

  function refresh() {
    const lead = leader();
    const ready = elements().every((element) => lengthOf(element) > 0);
    const duration = lead && ready ? lengthOf(lead) : 0;
    update({ duration, time: lead ? Math.min(timeOf(lead), duration) : 0 });
    mix();
  }

  /** Sets what is heard. Runs per frame during playback, so a timeline seam switches on time. */
  function mix() {
    const lead = leader();
    if (!lead) return;
    const length = lengthOf(lead);
    const progress = length > 0 ? timeOf(lead) / length : 0;
    for (const [side, element] of media) {
      const timeline = element.tagName === "AUDIO";
      const share = audibleShare(side, { ...balance, progress, timeline });
      const settable = trySetVolume(element, share);
      // iOS ignores volume and always reports 1. Mute the quieter version there instead of playing
      // both at full level, and leave an element the consumer muted alone.
      const mute = !settable && (share < 0.5 || (share === 0.5 && side === "before"));
      if (mute && !element.muted) {
        silenced.add(element);
        element.muted = true;
      } else if (!mute && silenced.delete(element)) {
        element.muted = false;
      }
    }
  }

  function tick() {
    mix();
    frame = requestAnimationFrame(tick);
  }

  function setPlaying(playing: boolean) {
    update({ playing });
    cancelAnimationFrame(frame);
    if (playing) tick();
    else {
      stalled.clear();
      held.clear();
    }
  }

  function start(element: HTMLMediaElement) {
    // play() restarts an element that has ended, so the shorter version waits on its last frame.
    if (!element.paused || timeOf(element) >= lengthOf(element) - endMargin) return;
    element.play().catch((error: unknown) => {
      // A pause or a new source interrupts play() with AbortError. Anything else means the
      // browser refused, and a version left behind would be out of step.
      if (error instanceof DOMException && error.name === "AbortError") return;
      if (media.has("before") || media.has("after")) pause();
    });
  }

  function move(element: HTMLMediaElement, time: number) {
    const target = Math.min(time, lengthOf(element));
    if (element.currentTime === target && !element.seeking) {
      targets.delete(element);
      return;
    }
    targets.set(element, target);
    element.currentTime = target;
  }

  function seek(time: number) {
    const lead = leader();
    if (!lead || state.get().duration === 0) return;
    const target = Math.min(Math.max(0, time), lengthOf(lead));
    for (const element of elements()) move(element, target);
    if (state.get().playing) for (const element of elements()) start(element);
    refresh();
  }

  function play() {
    const lead = leader();
    if (!lead || state.get().duration === 0) return;
    if (timeOf(lead) >= lengthOf(lead) - endMargin) seek(0);
    for (const element of elements()) if (element !== lead) move(element, timeOf(lead));
    // Levels first: iOS stops one audible element when another starts.
    mix();
    setPlaying(true);
    for (const element of elements()) start(element);
  }

  function pause() {
    setPlaying(false);
    for (const element of elements()) element.pause();
    // The two stop a few milliseconds apart; a still comparison needs the same frame.
    const lead = leader();
    if (!lead) return;
    for (const element of elements()) if (element !== lead) move(element, timeOf(lead));
    refresh();
  }

  /** Brings a version that has just loaded to where the other one is. */
  function join(element: HTMLMediaElement) {
    const other = elements().find((item) => item !== element);
    if (!other || lengthOf(element) === 0) return;
    if (timeOf(other) !== timeOf(element)) move(element, timeOf(other));
    if (state.get().playing) start(element);
  }

  function follow() {
    const lead = leader();
    if (!lead || lead.seeking || !state.get().playing) return;
    for (const element of elements()) {
      if (element === lead || element.paused || element.seeking) continue;
      const drift = lead.currentTime - element.currentTime;
      if (Math.abs(drift) > jumpDrift) {
        move(element, lead.currentTime);
        continue;
      }
      let rate = lead.playbackRate;
      if (Math.abs(drift) > ignoredDrift) rate *= 1 + drift;
      if (element.playbackRate !== rate) element.playbackRate = rate;
    }
  }

  function resume(element: HTMLMediaElement) {
    if (!stalled.delete(element) || stalled.size > 0) return;
    const waiting = [...held];
    held.clear();
    for (const other of waiting) start(other);
  }

  function handle(event: Event) {
    const element = event.currentTarget as HTMLMediaElement;
    const { playing } = state.get();
    switch (event.type) {
      case "play":
        // Started by its own controls or a media key.
        if (playing || element.paused) return;
        play();
        return;
      case "pause":
        // Ending also pauses, and so does holding a version while the other one buffers.
        if (!playing || !element.paused || element.ended || held.has(element)) return;
        pause();
        return;
      case "ended":
        if (element === leader()) setPlaying(false);
        refresh();
        return;
      case "waiting":
        if (!playing) return;
        stalled.add(element);
        for (const other of elements()) {
          if (other === element || other.paused) continue;
          held.add(other);
          other.pause();
        }
        return;
      case "canplay":
      case "playing":
        resume(element);
        return;
      case "seeked": {
        if (element.seeking) return;
        const own = targets.delete(element);
        // The end of the shorter version is not a place to pull the longer one back to.
        const parked = element !== leader() && element.currentTime >= lengthOf(element) - endMargin;
        if (!own && !parked) {
          for (const other of elements()) if (other !== element) move(other, element.currentTime);
        }
        refresh();
        return;
      }
      case "loadedmetadata":
        join(element);
        refresh();
        // The other version was started before this one could be.
        if (!playing && elements().some((item) => !item.paused)) play();
        return;
      case "error":
      case "emptied":
        // Nothing more will arrive from this source, so the other version stops waiting for it.
        targets.delete(element);
        resume(element);
        refresh();
        return;
      case "timeupdate":
        follow();
        refresh();
        return;
      default:
        refresh();
    }
  }

  const events = [
    "loadedmetadata",
    "durationchange",
    "emptied",
    "error",
    "timeupdate",
    "seeked",
    "play",
    "pause",
    "ended",
    "waiting",
    "canplay",
    "playing",
  ];

  function connect(side: MediaCompareSide, element: HTMLMediaElement) {
    media.set(side, element);
    for (const event of events) element.addEventListener(event, handle);
    join(element);
    refresh();
    return () => {
      for (const event of events) element.removeEventListener(event, handle);
      targets.delete(element);
      held.delete(element);
      silenced.delete(element);
      resume(element);
      if (media.get(side) === element) media.delete(side);
      if (media.size === 0) setPlaying(false);
      refresh();
    };
  }

  return {
    connect,
    seek,
    toggle() {
      if (state.get().playing) pause();
      else play();
    },
    setBalance(next: MediaCompareBalance) {
      balance = next;
      mix();
    },
  };
}

export type Playback = ReturnType<typeof createPlayback>;
