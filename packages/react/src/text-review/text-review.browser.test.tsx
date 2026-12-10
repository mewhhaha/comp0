import { afterEach, describe, expect, it, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { cleanupRoots, render } from "../../test/render.js";
import {
  TextReview,
  TextReviewAdd,
  TextReviewContent,
  TextReviewHighlight,
  TextReviewSelection,
  type TextReviewAnchor,
} from "./index.js";

afterEach(cleanupRoots);

function textBox(first: Text, from: number, to: number) {
  const range = document.createRange();
  range.setStart(first, from);
  range.setEnd(first, to);
  return range.getBoundingClientRect();
}

describe("TextReview", () => {
  it("captures a native pointer selection that spans inline markup", async () => {
    const add = vi.fn();
    const { container } = render(
      <TextReview annotations={[]} onHighlight={add}>
        <TextReviewContent id="passage" style={{ font: "20px monospace" }}>
          Alpha <strong>bravo</strong> charlie
        </TextReviewContent>
        <TextReviewAdd>Add highlight</TextReviewAdd>
      </TextReview>,
    );
    const paragraph = container.querySelector("#passage")!;
    const first = textBox(paragraph.firstChild as Text, 0, 1);
    const last = textBox(paragraph.querySelector("strong")!.firstChild as Text, 4, 5);
    const bounds = paragraph.getBoundingClientRect();

    await commands.pointerSequence([
      {
        type: "move",
        selector: "#passage",
        x: first.left - bounds.left + 1,
        y: first.top - bounds.top + first.height / 2,
      },
      { type: "down" },
      {
        type: "move",
        selector: "#passage",
        x: last.right - bounds.left - 1,
        y: last.top - bounds.top + last.height / 2,
        steps: 6,
      },
      { type: "up" },
    ]);
    await expect.element(page.getByRole("button", { name: "Add highlight" })).toBeEnabled();
    await userEvent.click(page.getByRole("button", { name: "Add highlight" }));

    expect(add).toHaveBeenCalledExactlyOnceWith({
      start: 0,
      end: 11,
      exact: "Alpha bravo",
      prefix: "",
      suffix: " charlie",
    });
  });

  it("supports native keyboard selection and keeps the saved range after wrapping and replacing markup", async () => {
    const add = vi.fn();
    const selected = vi.fn();
    const text = "Alpha bravo charlie delta";
    const app = (anchor?: TextReviewAnchor, narrow = false) => {
      let passage = (
        <>
          Alpha <strong>bravo</strong> charlie delta
        </>
      );
      if (narrow) passage = <em>{text}</em>;
      return (
        <TextReview
          annotations={anchor ? [{ id: "annotation", anchor }] : []}
          onHighlight={add}
          onActiveChange={selected}
        >
          <TextReviewContent
            id="passage"
            style={{ width: narrow ? 78 : 400, font: "20px monospace" }}
          >
            {passage}
          </TextReviewContent>
          <TextReviewSelection aria-label="Select text" />
          <TextReviewAdd>Add highlight</TextReviewAdd>
          <TextReviewHighlight annotationId="annotation">Open comments</TextReviewHighlight>
        </TextReview>
      );
    };
    const { rerender } = render(app());
    await userEvent.tab();
    await expect.element(page.getByRole("textbox", { name: "Select text" })).toHaveFocus();
    await userEvent.keyboard("{Control>}a{/Control}");
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "Add highlight" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(add).toHaveBeenCalledExactlyOnceWith({
      start: 0,
      end: text.length,
      exact: text,
      prefix: "",
      suffix: "",
    });

    rerender(app(add.mock.calls[0]![0]));
    let range = [...CSS.highlights.get("comp0-text-review")!][0]!;
    expect(range.toString()).toBe(text);
    expect((range as Range).getClientRects().length).toBeGreaterThan(0);

    rerender(app(add.mock.calls[0]![0], true));
    await expect
      .poll(() => [...CSS.highlights.get("comp0-text-review")!][0]!.toString())
      .toBe(text);
    range = [...CSS.highlights.get("comp0-text-review")!][0]!;
    expect((range as Range).getClientRects().length).toBeGreaterThan(1);
    await userEvent.click(page.getByRole("button", { name: "Open comments" }));
    expect(selected).toHaveBeenCalledExactlyOnceWith("annotation");
    await expect
      .element(page.getByRole("button", { name: "Open comments" }))
      .toHaveAttribute("aria-pressed", "true");
    expect([...CSS.highlights.get("comp0-text-review-active")!][0]!.toString()).toBe(text);
  });

  it("brings an offscreen annotation into its scrollport without moving keyboard focus", async () => {
    const before = "Earlier text";
    const quote = "Review this line";
    const selection = {
      start: before.length,
      end: before.length + quote.length,
      exact: quote,
      prefix: before,
      suffix: "",
    };
    const { container } = render(
      <TextReview annotations={[{ id: "lower", anchor: selection }]}>
        <TextReviewContent
          id="scrollport"
          tabIndex={-1}
          style={{ maxHeight: 80, overflowY: "auto" }}
        >
          <p style={{ minHeight: 300 }}>{before}</p>
          <p>{quote}</p>
        </TextReviewContent>
        <TextReviewHighlight annotationId="lower">Open review comment</TextReviewHighlight>
      </TextReview>,
    );
    const scrollport = container.querySelector("#scrollport")!;
    expect(scrollport.scrollTop).toBe(0);
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "Open review comment" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => scrollport.scrollTop).toBeGreaterThan(0);
    await expect.element(page.getByRole("button", { name: "Open review comment" })).toHaveFocus();
  });
  it("maps keyboard selection through CRLF and keeps focus after adding", async () => {
    const add = vi.fn();
    const text = "Alpha\r\nBeta";
    render(
      <TextReview annotations={[]} onHighlight={add}>
        <TextReviewContent>{text}</TextReviewContent>
        <TextReviewSelection aria-label="Select text" />
        <TextReviewAdd>Add highlight</TextReviewAdd>
        <button type="button">Next control</button>
      </TextReview>,
    );
    const source = page.getByRole("textbox", { name: "Select text" });
    const button = page.getByRole("button", { name: "Add highlight" });
    await userEvent.tab();
    await expect.element(source).toHaveFocus();
    await userEvent.keyboard("{Control>}a{/Control}");
    await userEvent.tab();
    await expect.element(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(add).toHaveBeenCalledExactlyOnceWith({
      start: 0,
      end: text.length,
      exact: text,
      prefix: "",
      suffix: "",
    });
    await expect.element(button).toHaveFocus();
    await expect.element(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    expect(add).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "Next control" })).toHaveFocus();
    expect((button.element() as HTMLButtonElement).disabled).toBe(true);
  });

  it("reveals a horizontally clipped passage without moving focus", async () => {
    const before = "x".repeat(160);
    const quote = "target passage";
    const anchor = {
      start: before.length,
      end: before.length + quote.length,
      exact: quote,
      prefix: before.slice(-32),
      suffix: "",
    };
    const { container } = render(
      <TextReview annotations={[{ id: "annotation", anchor }]}>
        <div id="horizontal" tabIndex={-1} style={{ width: 300, overflowX: "auto" }}>
          <TextReviewContent style={{ whiteSpace: "pre", fontFamily: "monospace" }}>
            {before + quote}
          </TextReviewContent>
        </div>
        <TextReviewHighlight annotationId="annotation">Open comment</TextReviewHighlight>
      </TextReview>,
    );
    const scrollport = container.querySelector("#horizontal")!;
    expect(scrollport.scrollLeft).toBe(0);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => scrollport.scrollLeft).toBeGreaterThan(0);
    const range = [...CSS.highlights.get("comp0-text-review-active")!][0]! as Range;
    expect(range.getBoundingClientRect().right).toBeLessThanOrEqual(
      scrollport.getBoundingClientRect().right + 1,
    );
    await expect.element(page.getByRole("button", { name: "Open comment" })).toHaveFocus();
  });
});
