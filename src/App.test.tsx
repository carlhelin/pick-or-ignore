import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import rawData from "../public/data/english.json";
import { App } from "./App";
import { parseGameData } from "./data";
import { WordPicture } from "./components/WordPicture";

const data = parseGameData(rawData);
const firstTrial = { ...data, trials: [data.trials[0]] };
const renderGame = () => render(<App loader={async () => firstTrial} random={() => 0} />);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Pick or Ignore", () => {
  it.each([
    ["bus", "yellow bus"],
    ["pen", "blue pen"],
    ["fox", "fox face"],
    ["drum", "red drum with drumsticks"],
  ])("renders a recognizable %s illustration", (kind, label) => {
    render(<WordPicture kind={kind} completed={false} />);
    expect(screen.getByRole("img", { name: label })).toBeInTheDocument();
  });

  it("starts from the switch and locks a revealed target into its matching slot", async () => {
    renderGame();

    const powerSwitch = await screen.findByRole("switch", { name: "Turn bubble machine on" });
    expect(screen.getByText("c")).toBeInTheDocument();
    fireEvent.click(powerSwitch);
    expect(powerSwitch).toHaveAttribute("aria-checked", "true");
    expect(powerSwitch).toHaveAccessibleName("Turn bubble machine off");

    const bubble = await screen.findByRole("button", { name: "Pop bubble" });
    expect(bubble).toHaveTextContent("a");
    fireEvent.click(bubble);
    expect(document.querySelector(".bubble-pop")).toBeInTheDocument();
    expect(document.querySelectorAll(".bubble-pop-particle")).toHaveLength(8);
    const letter = screen.getByRole("button", { name: "Drag letter a" });
    const slot = screen.getByLabelText("Empty position 2");
    vi.spyOn(document, "elementsFromPoint").mockReturnValue([slot]);

    fireEvent.pointerDown(letter, { pointerId: 1, clientX: 20, clientY: 20 });
    fireEvent.pointerMove(letter, { pointerId: 1, clientX: 80, clientY: 80 });
    fireEvent.pointerUp(letter, { pointerId: 1, clientX: 80, clientY: 80 });

    expect(screen.getByLabelText("Position 2: a")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Great spelling!" })).toBeInTheDocument());
  });

  it("turns the machine off without preserving an active bubble", async () => {
    renderGame();

    fireEvent.click(await screen.findByRole("switch", { name: "Turn bubble machine on" }));
    expect(await screen.findByRole("button", { name: "Pop bubble" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("switch", { name: "Turn bubble machine off" }));
    expect(screen.queryByRole("button", { name: "Pop bubble" })).not.toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Turn bubble machine on" })).toHaveAttribute("aria-checked", "false");
  });

  it("keeps one bubble active until its 4000 ms lifetime ends", async () => {
    vi.useFakeTimers();
    await act(async () => {
      renderGame();
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole("switch", { name: "Turn bubble machine on" }));
    const firstBubble = screen.getByRole("button", { name: "Pop bubble" });
    expect(screen.getAllByRole("button", { name: "Pop bubble" })).toHaveLength(1);

    act(() => vi.advanceTimersByTime(3999));
    expect(screen.getByRole("button", { name: "Pop bubble" })).toBe(firstBubble);

    act(() => vi.advanceTimersByTime(1));
    expect(screen.getAllByRole("button", { name: "Pop bubble" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Pop bubble" })).not.toBe(firstBubble);
  });

  it("pauses the decision window while a letter is held and resumes it on release", async () => {
    vi.useFakeTimers();
    await act(async () => {
      renderGame();
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole("switch", { name: "Turn bubble machine on" }));
    fireEvent.click(screen.getByRole("button", { name: "Pop bubble" }));
    const letter = screen.getByRole("button", { name: "Drag letter a" });
    act(() => vi.advanceTimersByTime(2000));
    fireEvent.pointerDown(letter, { pointerId: 1, clientX: 20, clientY: 20 });
    fireEvent.pointerMove(letter, { pointerId: 1, clientX: 80, clientY: 80 });

    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("button", { name: "Drag letter a" })).toHaveClass("is-dragging");

    fireEvent.pointerCancel(letter, { pointerId: 1 });
    expect(screen.getByRole("button", { name: "Drag letter a" })).not.toHaveClass("is-dragging");
    act(() => vi.advanceTimersByTime(999));
    expect(screen.getByRole("button", { name: "Drag letter a" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole("button", { name: "Drag letter a" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pop bubble" }));
    const nextLetter = screen.getByRole("button", { name: "Drag letter a" });
    fireEvent.pointerDown(nextLetter, { pointerId: 2, clientX: 20, clientY: 20 });
    expect(nextLetter).toHaveClass("is-dragging");
  });

  it("shows the dragged letter outside the clipped bubble stage, following the pointer", async () => {
    renderGame();

    fireEvent.click(await screen.findByRole("switch", { name: "Turn bubble machine on" }));
    fireEvent.click(await screen.findByRole("button", { name: "Pop bubble" }));
    const letter = screen.getByRole("button", { name: "Drag letter a" });
    fireEvent.pointerDown(letter, { pointerId: 1, clientX: 20, clientY: 20 });
    fireEvent.pointerMove(letter, { pointerId: 1, clientX: 120, clientY: 90 });

    const ghost = document.querySelector<HTMLElement>(".drag-ghost");
    expect(ghost?.parentElement).toBe(document.body);
    expect(ghost).toHaveStyle({ left: "120px", top: "90px" });

    fireEvent.pointerUp(letter, { pointerId: 1, clientX: 120, clientY: 90 });
    expect(document.querySelector(".drag-ghost")).toBeNull();
  });

  it("returns a letter released away from every slot without counting it as wrong", async () => {
    renderGame();

    fireEvent.click(await screen.findByRole("switch", { name: "Turn bubble machine on" }));
    fireEvent.click(await screen.findByRole("button", { name: "Pop bubble" }));
    const letter = screen.getByRole("button", { name: "Drag letter a" });
    fireEvent.pointerDown(letter, { pointerId: 1, clientX: 20, clientY: 20 });
    fireEvent.pointerUp(letter, { pointerId: 1, clientX: 20, clientY: 20 });

    expect(screen.getByRole("button", { name: "Drag letter a" })).not.toHaveClass("is-dragging");
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("removes a letter dropped on the wrong slot and keeps the target open", async () => {
    renderGame();

    fireEvent.click(await screen.findByRole("switch", { name: "Turn bubble machine on" }));
    fireEvent.click(await screen.findByRole("button", { name: "Pop bubble" }));
    const letter = screen.getByRole("button", { name: "Drag letter a" });
    vi.spyOn(document, "elementsFromPoint").mockReturnValue([screen.getByLabelText("Position 1: c")]);
    fireEvent.pointerDown(letter, { pointerId: 1, clientX: 20, clientY: 20 });
    fireEvent.pointerUp(letter, { pointerId: 1, clientX: 80, clientY: 80 });

    expect(screen.queryByRole("button", { name: "Drag letter a" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Empty position 2")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Try again.");
  });
});
