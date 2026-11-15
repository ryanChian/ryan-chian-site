// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Mascot } from "@/components/mascot/Mascot";
import { MotionPrefsProvider, useMotionPrefs } from "@/components/motion/MotionPrefs";
import { PointerProvider } from "@/components/pointer/PointerProvider";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  default: ({ priority: _p, unoptimized: _u, ...props }: Record<string, unknown>) => <img {...props} />,
}));

function PauseButton() {
  const { togglePaused } = useMotionPrefs();
  return (
    <button type="button" onClick={togglePaused}>
      pause
    </button>
  );
}

function Harness({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <StrictMode>
      <MotionPrefsProvider>
        <PointerProvider>
          {children}
          <PauseButton />
        </PointerProvider>
      </MotionPrefsProvider>
    </StrictMode>
  );
}

beforeAll(() => {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
});

let errorSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  errorSpy.mockRestore();
});

describe("Mascot", () => {
  test("mounts and unmounts in StrictMode without errors", () => {
    // Arrange + Act
    const { unmount } = render(<Mascot />, { wrapper: Harness });
    expect(screen.getByAltText(/chibi character/i)).toBeTruthy();
    unmount();

    // Assert
    expect(errorSpy).not.toHaveBeenCalled();
  });

  test("pausing motion and then unmounting raises no errors", async () => {
    // Arrange
    const { unmount } = render(<Mascot />, { wrapper: Harness });

    // Act
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "pause" })));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "pause" })));
    unmount();

    // Assert
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
