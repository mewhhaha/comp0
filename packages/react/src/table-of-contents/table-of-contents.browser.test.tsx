import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import { TableOfContents, TableOfContentsLink, type TableOfContentsProps } from "./index.js";

const sections = [
  { id: "install", height: 300 },
  { id: "use", height: 300 },
  { id: "style", height: 300 },
  // Too short to ever reach the top.
  { id: "help", height: 40 },
  { id: "credits", height: 40 },
];

function Fixture({
  sticky = 0,
  onChange,
}: {
  sticky?: number;
  onChange?: TableOfContentsProps["onChange"];
}) {
  const viewport = useRef<HTMLElement>(null);
  return (
    <>
      <TableOfContents viewport={viewport} onChange={onChange}>
        {sections.map(({ id }) => (
          <TableOfContentsLink key={id} value={id}>
            {id}
          </TableOfContentsLink>
        ))}
      </TableOfContents>
      <section
        ref={viewport}
        aria-label="Article"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the keyboard scrolls it
        tabIndex={0}
        style={{ height: 200, overflow: "auto", scrollPaddingTop: sticky }}
      >
        <p style={{ height: 100, margin: 0 }}>Introduction</p>
        {sections.map(({ id, height }) => (
          <section key={id} id={id} style={{ height }}>
            <h2 style={{ margin: 0 }}>{id}</h2>
          </section>
        ))}
      </section>
    </>
  );
}

const article = () => page.getByRole("region", { name: "Article" }).element();
const current = () =>
  [...document.querySelectorAll("[aria-current=location]")].map((link) => link.textContent);

describe("table of contents", () => {
  afterEach(cleanupRoots);

  it("marks the section being read as the reader scrolls", async () => {
    const onChange = vi.fn();
    const { container } = render(<Fixture onChange={onChange} />);
    expect(current()).toEqual([]);
    article().scrollTop = 100;
    await expect.poll(current).toEqual(["install"]);
    article().scrollTop = 420;
    await expect.poll(current).toEqual(["use"]);
    article().scrollTop = 0;
    await expect.poll(current).toEqual([]);
    expect(onChange.mock.calls).toEqual([["install"], ["use"], [""]]);
    article().scrollTop = 9999;
    await expect.poll(current).toEqual(["credits"]);
    await expectNoAxeViolations(container);
  });

  it("counts a section as reached below a sticky header", async () => {
    render(<Fixture sticky={50} />);
    article().scrollTop = 40;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(current()).toEqual([]);
    article().scrollTop = 50;
    await expect.poll(current).toEqual(["install"]);
  });

  it("keeps a followed link marked when its section cannot reach the top", async () => {
    render(<Fixture />);
    await userEvent.click(page.getByRole("link", { name: "help" }));
    await expect.poll(() => article().scrollTop).toBeGreaterThan(0);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(current()).toEqual(["help"]);
    // The reader's own scrolling takes over again.
    article().scrollTop = 100;
    await expect.poll(current).toEqual(["install"]);
  });
});
