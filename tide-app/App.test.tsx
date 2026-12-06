import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import App from "./App";
import {
  fetchTodayTides,
  fetchTodayTimeline,
  getCurrentPredictedLevel,
  getTideDirection,
  getTideStatus,
} from "./lib/tide";

jest.mock("./lib/useNow", () => ({
  useNow: () => new Date("2026-12-06T10:00:00+08:00").getTime(),
}));

jest.mock("./lib/tide", () => {
  const actual = jest.requireActual("./lib/tide");
  return {
    ...actual,
    fetchTodayTides: jest.fn(),
    fetchTodayTimeline: jest.fn(),
    getCurrentPredictedLevel: jest.fn(),
    getTideStatus: jest.fn(),
    getTideDirection: jest.fn(),
  };
});

const mockFetchTodayTides = jest.mocked(fetchTodayTides);
const mockFetchTodayTimeline = jest.mocked(fetchTodayTimeline);
const mockGetCurrentPredictedLevel = jest.mocked(getCurrentPredictedLevel);
const mockGetTideStatus = jest.mocked(getTideStatus);
const mockGetTideDirection = jest.mocked(getTideDirection);

const sampleEvents = [
  {
    type: "HIGH" as const,
    time: "2026-12-06T06:00:00+08:00",
    height: 1.24,
  },
  {
    type: "LOW" as const,
    time: "2026-12-06T12:00:00+08:00",
    height: 0.31,
  },
];

const sampleTimeline = [
  { time: "2026-12-06T10:00:00+08:00", height_m: 0.75 },
];

describe("App interactions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchTodayTides.mockResolvedValue(sampleEvents);
    mockFetchTodayTimeline.mockResolvedValue(sampleTimeline);
    mockGetCurrentPredictedLevel.mockReturnValue(0.75);
    mockGetTideStatus.mockReturnValue({
      direction: "rising",
      next: sampleEvents[0],
    });
    mockGetTideDirection.mockReturnValue("rising");
  });

  it("loads daily tide data and switches to the 7-day forecast", async () => {
    const view = await render(<App />);

    expect(await view.findByText("0.75")).toBeTruthy();
    expect(view.getByText("2 EVENTS")).toBeTruthy();

    fireEvent.press(view.getByText("7 Days"));

    expect(await view.findByText("The next 7 days")).toBeTruthy();
    expect(view.getAllByText("Today").length).toBeGreaterThan(0);
  });

  it("toggles between dark and light themes", async () => {
    const view = await render(<App />);
    const lightModeButton = view.getByRole("button", {
      name: "Switch to light mode",
    });

    await fireEvent.press(lightModeButton);

    await waitFor(() => {
      expect(
        view.getByRole("button", { name: "Switch to dark mode" })
      ).toBeTruthy();
    });
  });

  it("opens a selected weekly day in the daily view", async () => {
    const view = await render(<App />);
    fireEvent.press(view.getByText("7 Days"));

    await view.findByText("The next 7 days");
    fireEvent.press(view.getAllByText("Today")[0]);

    expect(await view.findByText("Today · Philippine Time")).toBeTruthy();
  });

  it("shows an error and can retry the selected day's request", async () => {
    mockFetchTodayTides.mockRejectedValueOnce(
      new Error("Unable to connect to the tide station.")
    );
    mockFetchTodayTimeline.mockRejectedValueOnce(
      new Error("Unable to connect to the tide station.")
    );

    const view = await render(<App />);
    expect(
      await view.findByText("Unable to connect to the tide station.")
    ).toBeTruthy();

    mockFetchTodayTides.mockResolvedValue(sampleEvents);
    mockFetchTodayTimeline.mockResolvedValue(sampleTimeline);
    fireEvent.press(view.getByText("Try again"));

    await waitFor(() => {
      expect(view.getByText("0.75")).toBeTruthy();
    });
  });
});
