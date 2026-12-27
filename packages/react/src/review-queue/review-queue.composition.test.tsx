import { act, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireKeyDown, setup } from "../../test/render.js";
import {
  ReviewQueue,
  ReviewQueueApprove,
  ReviewQueueGroup,
  ReviewQueueItem,
  ReviewQueueReject,
  ReviewQueueTitle,
  ReviewQueueUndo,
  type ReviewQueueDecisions,
  type ReviewQueueProps,
} from "./index.js";

const safe = ["typo", "comma"];
const values = ["price", "terms", ...safe];

function Item({ value }: { value: string }) {
  return (
    <ReviewQueueItem value={value}>
      <ReviewQueueTitle>{value}</ReviewQueueTitle>
      <input aria-label={`Note on ${value}`} />
      <ReviewQueueReject>Reject</ReviewQueueReject>
      <ReviewQueueApprove>Approve</ReviewQueueApprove>
    </ReviewQueueItem>
  );
}

function Fixture({ folded, ...props }: Partial<ReviewQueueProps> & { folded?: boolean }) {
  return (
    <ReviewQueue aria-label="Changes" {...props} values={values}>
      <Item value="price" />
      <Item value="terms" />
      <ReviewQueueGroup values={safe}>
        <ReviewQueueTitle>Small fixes</ReviewQueueTitle>
        <ReviewQueueApprove>Approve all</ReviewQueueApprove>
        {!folded && safe.map((value) => <Item key={value} value={value} />)}
      </ReviewQueueGroup>
      <ReviewQueueUndo>Undo</ReviewQueueUndo>
    </ReviewQueue>
  );
}

function open(props?: Parameters<typeof Fixture>[0]) {
  const view = setup(<Fixture {...props} />);
  const item = (name: string) => view.getByRole("group", { name });
  const button = (name: string, part: "approve" | "reject") =>
    item(name).querySelector<HTMLButtonElement>(`[data-comp0=review-queue-${part}]`)!;
  return { ...view, item, button };
}

describe("review queue composition", () => {
  it("starts at the first waiting item and names items by their title", () => {
    const { item, button } = open({ defaultDecisions: { price: "approved" } });
    expect(item("price").getAttribute("data-verdict")).toBe("approved");
    expect(item("terms").getAttribute("aria-current")).toBe("true");
    const title = document.getElementById(
      button("terms", "approve").getAttribute("aria-describedby")!,
    );
    expect(title?.textContent).toBe("terms");
  });

  it("keeps the same button focused on the next item, and ends on the queue", async () => {
    const { item, button, user } = open();
    act(() => button("price", "reject").focus());
    await user.keyboard("{Enter}");
    expect(item("price").getAttribute("data-verdict")).toBe("rejected");
    expect(document.activeElement).toBe(button("terms", "reject"));
    await user.keyboard("{Enter}{Enter}{Enter}");
    expect(document.activeElement).toBe(item("Changes"));
    expect(item("Changes").querySelector("[data-current]")).toBeNull();
  });

  it("decides with the left and right arrows and moves with up and down", async () => {
    const { item, user } = open();
    act(() => item("price").focus());
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(item("terms"));
    await user.keyboard("{ArrowRight}");
    expect(item("terms").getAttribute("data-verdict")).toBe("approved");
    expect(document.activeElement).toBe(item("typo"));
    await user.keyboard("{ArrowLeft}");
    expect(item("typo").getAttribute("data-verdict")).toBe("rejected");
    await user.keyboard("{ArrowRight}");
    // The skipped one comes back last.
    expect(document.activeElement).toBe(item("price"));
  });

  it("follows the reading direction", async () => {
    document.documentElement.dir = "rtl";
    document.documentElement.style.direction = "rtl";
    const { item, user } = open();
    act(() => item("price").focus());
    await user.keyboard("{ArrowLeft}");
    expect(item("price").getAttribute("data-verdict")).toBe("approved");
    document.documentElement.removeAttribute("dir");
    document.documentElement.removeAttribute("style");
  });

  it("leaves the keys of other controls in an item alone", async () => {
    const { item, getByRole, user } = open();
    await user.type(getByRole("textbox", { name: "Note on price" }), "ab{ArrowLeft}{ArrowRight}");
    await user.keyboard("{ArrowDown}{Control>}z{/Control}");
    expect(item("price").hasAttribute("data-verdict")).toBe(false);
    expect(item("price").hasAttribute("data-current")).toBe(true);
  });

  it("does not let a held key decide everything", () => {
    const { item } = open();
    act(() => item("price").focus());
    // oxlint-disable-next-line comp0/no-synthetic-events -- userEvent does not mark repeated keys for a moved focus
    fireKeyDown(item("price"), "ArrowRight", { repeat: true });
    expect(item("price").hasAttribute("data-verdict")).toBe(false);
  });

  it("approves what is still waiting in a group and undoes it in one go", async () => {
    const onDecisionsChange = vi.fn();
    const { item, getByRole, button, user } = open({ onDecisionsChange });
    await user.click(button("typo", "reject"));
    await user.click(getByRole("button", { name: "Approve all" }));
    expect(onDecisionsChange).toHaveBeenLastCalledWith({ typo: "rejected", comma: "approved" });
    expect(item("Small fixes").hasAttribute("data-decided")).toBe(true);
    // The item takes focus, not its button, so another Enter approves nothing unseen.
    expect(document.activeElement).toBe(item("price"));

    await user.keyboard("{Control>}z{/Control}");
    expect(onDecisionsChange).toHaveBeenLastCalledWith({ typo: "rejected" });
    expect(document.activeElement).toBe(item("comma"));
    await user.click(getByRole("button", { name: "Undo" }));
    expect(onDecisionsChange).toHaveBeenLastCalledWith({});
    expect((getByRole("button", { name: "Undo" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("stops at a folded group, never on its button", async () => {
    const { item, button, user } = open({ folded: true });
    await user.click(button("price", "approve"));
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(item("Small fixes"));
    await user.keyboard("{Enter}{ArrowRight}");
    expect(item("Small fixes").hasAttribute("data-decided")).toBe(false);
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(item("terms"));
  });

  it("reaches an item that is only mounted once it is current", async () => {
    function Deck() {
      const [current, setCurrent] = useState("price");
      const [decisions, setDecisions] = useState<ReviewQueueDecisions>({});
      return (
        <ReviewQueue
          aria-label="Changes"
          values={values}
          value={current}
          onChange={setCurrent}
          decisions={decisions}
          onDecisionsChange={setDecisions}
        >
          {current && <Item key={current} value={current} />}
        </ReviewQueue>
      );
    }
    const { getByRole, user } = setup(<Deck />);
    act(() => getByRole("group", { name: "price" }).focus());
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(getByRole("group", { name: "terms" }));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(getByRole("group", { name: "typo" }));
  });

  it("forgets its undo steps when the app starts over", async () => {
    function Host() {
      const [decisions, setDecisions] = useState<ReviewQueueDecisions>({});
      return (
        <>
          <Fixture decisions={decisions} onDecisionsChange={setDecisions} />
          <button onClick={() => setDecisions({})}>Start over</button>
        </>
      );
    }
    const { getByRole, getAllByRole, user } = setup(<Host />);
    await user.click(getAllByRole("button", { name: "Approve" })[0]!);
    const undo = getByRole("button", { name: "Undo" }) as HTMLButtonElement;
    expect(undo.disabled).toBe(false);
    await user.click(getByRole("button", { name: "Start over" }));
    expect(undo.disabled).toBe(true);
  });
});
