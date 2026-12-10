import { act, useRef, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { setup } from "../../test/render.js";
import { BusyRegion } from "../busy-region/index.js";
import { Toast } from "./Toast.js";
import { ToastClose } from "./ToastClose.js";
import { ToastProvider } from "./ToastProvider.js";
import { ToastRegion } from "./ToastRegion.js";
import { useToast } from "./useToast.js";

function NotifyButton({ content }: { content: ReactNode }) {
  const { notify } = useToast();
  return (
    <button type="button" onClick={() => notify(content, { timeout: null })}>
      Notify
    </button>
  );
}

function App() {
  return (
    <ToastProvider>
      <NotifyButton content="Saved" />
      <ToastRegion>
        {(toast) => (
          <Toast toast={toast}>
            {toast.content}
            <button type="button" disabled>
              Disabled action
            </button>
            <ToastClose />
          </Toast>
        )}
      </ToastRegion>
    </ToastProvider>
  );
}

function DismissAction({ id }: { id: string }) {
  const { dismiss } = useToast();
  return (
    <button type="button" onClick={() => dismiss(id)}>
      Dismiss via API
    </button>
  );
}

function dismissButtons() {
  return document.querySelectorAll<HTMLButtonElement>("[data-comp0='toast-close']");
}

describe("toast dismissal", () => {
  it("removes only its own toast through ToastClose with a default label", async () => {
    const { getByRole, user } = setup(<App />);
    await user.click(getByRole("button", { name: "Notify" }));
    await user.click(getByRole("button", { name: "Notify" }));

    const buttons = dismissButtons();
    expect(buttons).toHaveLength(2);
    expect(buttons[0]!.getAttribute("aria-label")).toBe("Dismiss notification");
    expect(buttons[0]!.getAttribute("type")).toBe("button");

    await user.click(buttons[0]!);
    expect(document.querySelectorAll("[role='status']")).toHaveLength(1);
  });

  it("moves focus to the next toast when dismissing a focused toast", async () => {
    const { getByRole, user } = setup(<App />);
    await user.click(getByRole("button", { name: "Notify" }));
    await user.click(getByRole("button", { name: "Notify" }));

    const buttons = dismissButtons();
    await user.click(buttons[0]!);

    expect(document.querySelectorAll("[role='status']")).toHaveLength(1);
    expect(document.activeElement).toBe(buttons[1]);
  });

  it("restores outside focus when a focused toast action calls dismiss", async () => {
    const { getByRole, user } = setup(
      <ToastProvider>
        <NotifyButton content="Saved" />
        <ToastRegion>
          {(toast) => (
            <Toast toast={toast}>
              <DismissAction id={toast.id} />
            </Toast>
          )}
        </ToastRegion>
      </ToastProvider>,
    );
    const notify = getByRole("button", { name: "Notify" });
    await user.click(notify);
    const action = getByRole("button", { name: "Dismiss via API" });
    act(() => action.focus());
    await user.keyboard("{Enter}");

    expect(action.isConnected).toBe(false);
    expect(document.activeElement).toBe(notify);
  });

  it("skips a previously dismissed toast when two dismissals are batched", async () => {
    function Notifications() {
      const { notify, dismiss } = useToast();
      const lastTwo = useRef<string[]>([]);
      return (
        <>
          <button
            type="button"
            onClick={() => {
              notify("First", { timeout: null });
              lastTwo.current = [
                notify("Second", { timeout: null }),
                notify("Third", { timeout: null }),
              ];
            }}
          >
            Notify three
          </button>
          <ToastRegion>
            {(toast) => {
              let action = <ToastClose aria-label={`Close ${toast.content}`} />;
              if (toast.content === "Second") {
                action = (
                  <button
                    type="button"
                    onClick={() => {
                      for (const id of lastTwo.current) dismiss(id);
                    }}
                  >
                    Dismiss two
                  </button>
                );
              }
              return <Toast toast={toast}>{action}</Toast>;
            }}
          </ToastRegion>
        </>
      );
    }
    const { user, getByRole, queryByRole } = setup(
      <ToastProvider>
        <Notifications />
      </ToastProvider>,
    );
    await user.click(getByRole("button", { name: "Notify three" }));
    const dismiss = getByRole("button", { name: "Dismiss two" });
    act(() => dismiss.focus());
    await user.keyboard("{Enter}");

    expect(queryByRole("button", { name: "Dismiss two" })).toBeNull();
    expect(queryByRole("button", { name: "Close Third" })).toBeNull();
    expect(document.activeElement).toBe(getByRole("button", { name: "Close First" }));
  });

  it.each([
    { busy: true, restored: false },
    { busy: false, restored: true },
  ])(
    "hands focus off after a later dismiss (busy: $busy, restored: $restored)",
    async ({ busy, restored }) => {
      function LaterDismiss({ id }: { id: string }) {
        const { dismiss } = useToast();
        return (
          <button type="button" onClick={() => setTimeout(() => dismiss(id), 50)}>
            Dismiss later
          </button>
        );
      }
      const { getByRole, user } = setup(
        <BusyRegion busy={busy}>
          <ToastProvider>
            <NotifyButton content="Saved" />
            <ToastRegion>
              {(toast) => (
                <Toast toast={toast}>
                  <LaterDismiss id={toast.id} />
                </Toast>
              )}
            </ToastRegion>
          </ToastProvider>
        </BusyRegion>,
      );
      const notify = getByRole("button", { name: "Notify" });
      await user.click(notify);
      const action = getByRole("button", { name: "Dismiss later" });
      act(() => action.focus());
      await user.click(action);
      // The dismissal arrives after the click's event-loop turn, so it is not a response to input.
      await act(() => new Promise((resolve) => setTimeout(resolve, 150)));

      expect(action.isConnected).toBe(false);
      expect(document.activeElement === notify).toBe(restored);
    },
  );

  it("dismissing an unfocused toast leaves focus alone", async () => {
    const { getByRole, user } = setup(<App />);
    const notify = getByRole("button", { name: "Notify" });
    await user.click(notify);

    // Dismiss through the keyboard-free path: focus stays on Notify.
    act(() => notify.focus());
    act(() => document.querySelector<HTMLButtonElement>("[data-comp0='toast-close']")!.click());

    expect(document.activeElement).toBe(notify);
  });
});
