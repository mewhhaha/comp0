import { createElement, useEffect, useState } from "react";

const pickerStyles = `
@supports (appearance: base-select) and selector(::picker(select)) {
  .native-select-example:has(> button > selectedcontent),
  .native-select-example:has(> button > selectedcontent)::picker(select) {
    appearance: base-select;
  }

  .native-select-example:has(> button > selectedcontent)::picker(select) {
    background: Canvas;
    color: CanvasText;
    border: 1px solid GrayText;
    border-radius: 0.5rem;
  }

  .native-select-example:has(> button > selectedcontent) option {
    padding: 0.5rem 0.75rem;
  }
}
`;

export function Example() {
  const [customizable, setCustomizable] = useState(false);
  const [submitted, setSubmitted] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setCustomizable(
        CSS.supports("appearance", "base-select") &&
          CSS.supports("selector(::picker(select))") &&
          "HTMLSelectedContentElement" in window,
      );
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <form
      className="flex w-full max-w-xs flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get("delivery") ?? ""));
      }}
    >
      <style>{pickerStyles}</style>
      <label className="grid w-full gap-1 text-sm font-medium">
        Delivery speed
        <select
          className="native-select-example min-h-11 w-full rounded border border-zinc-400 px-3 py-2 text-base outline-teal-600 focus-visible:outline-2 dark:border-white/30 dark:outline-teal-400"
          defaultValue=""
          name="delivery"
          required
        >
          {customizable && <button type="button">{createElement("selectedcontent")}</button>}
          <option value="">Choose delivery</option>
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
      </label>
      <button
        type="submit"
        className="rounded bg-teal-700 px-3 py-2 text-sm text-white outline-teal-600 focus-visible:outline-2 dark:bg-teal-400 dark:text-zinc-950"
      >
        Save delivery
      </button>
      <output className="text-sm">{submitted && `Saved: ${submitted}`}</output>
    </form>
  );
}
