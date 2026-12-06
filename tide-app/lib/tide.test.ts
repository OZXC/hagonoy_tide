import {
  fetchTodayTides,
  fetchTodayTimeline,
  formatCountdown,
  getCurrentPredictedLevel,
  getTideDirection,
  getTideStatus,
  shiftDate,
} from "./tide";

describe("shiftDate", () => {
  it("handles month and year boundaries", () => {
    expect(shiftDate("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftDate("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("formatCountdown", () => {
  it("formats minutes and hours", () => {
    expect(formatCountdown(29 * 60 * 1000)).toBe("29 min");
    expect(formatCountdown(90 * 60 * 1000)).toBe("1 h 30 min");
  });

  it("never returns a negative countdown", () => {
    expect(formatCountdown(-60000)).toBe("0 min");
  });
});

describe("getTideStatus", () => {
  const extremes = [
    { type: "HIGH" as const, time: "2026-12-06T06:00:00+08:00", height: 1.2 },
    { type: "LOW" as const, time: "2026-12-06T12:00:00+08:00", height: 0.3 },
  ];

  it("returns the next tide and matching direction", () => {
    expect(
      getTideStatus(extremes, new Date("2026-12-06T05:00:00+08:00").getTime())
    ).toEqual({
      direction: "rising",
      next: extremes[0],
    });
  });

  it("reports no next tide after today's events", () => {
    expect(
      getTideStatus(extremes, new Date("2026-12-06T13:00:00+08:00").getTime())
    ).toEqual({
      direction: "rising",
      next: null,
    });
  });

  it("returns null for missing data", () => {
    expect(getTideStatus([])).toBeNull();
  });
});

describe("getTideDirection", () => {
  const timeline = [
    { time: "2026-12-06T10:00:00+08:00", height_m: 0.4 },
    { time: "2026-12-06T11:00:00+08:00", height_m: 0.8 },
  ];

  it("detects rising and falling predictions", () => {
    const atTen = new Date(timeline[0].time).getTime();
    expect(getTideDirection(timeline, atTen)).toBe("rising");

    const falling = [
      { time: "2026-12-06T10:00:00+08:00", height_m: 0.8 },
      { time: "2026-12-06T11:00:00+08:00", height_m: 0.4 },
    ];
    expect(getTideDirection(falling, atTen)).toBe("falling");
  });

  it("returns null when there is insufficient data", () => {
    expect(getTideDirection([], Date.now())).toBeNull();
  });
});

describe("getCurrentPredictedLevel", () => {
  it("uses the closest recent timeline point", () => {
    const now = new Date("2026-12-06T10:20:00+08:00");
    const timeline = [
      { time: "2026-12-06T10:00:00+08:00", height_m: 0.4 },
      { time: "2026-12-06T11:00:00+08:00", height_m: 0.8 },
    ];

    expect(getCurrentPredictedLevel(timeline, now)).toBe(0.4);
  });

  it("does not return stale predictions", () => {
    const now = new Date("2026-12-06T20:00:00+08:00");
    const timeline = [
      { time: "2026-12-06T10:00:00+08:00", height_m: 0.4 },
    ];

    expect(getCurrentPredictedLevel(timeline, now)).toBeNull();
  });
});

describe("tide API parsing", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("maps API tide events to app values", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        location: { id: "hagonoy", name: "Hagonoy", province: "Bulacan", country: "PH" },
        date: "2026-12-06",
        timezone: "Asia/Manila",
        events: [{ type: "HIGH", time: "06:00", height_m: 1.24 }],
      }),
    } as Response);

    await expect(fetchTodayTides("2026-12-06")).resolves.toEqual([
      { type: "HIGH", time: "2026-12-06T06:00:00+08:00", height: 1.24 },
    ]);
  });

  it("throws an error for failed tide requests", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue({
      ok: false,
      status: 503,
    } as Response);

    await expect(fetchTodayTides("2026-12-06")).rejects.toThrow(
      "Failed to fetch tides: 503"
    );
  });

  it("returns timeline predictions", async () => {
    const timeline = [
      { time: "2026-12-06T10:00:00+08:00", height_m: 0.4 },
    ];
    jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ date: "2026-12-06", timeline }),
    } as Response);

    await expect(fetchTodayTimeline("2026-12-06")).resolves.toEqual(timeline);
  });
});
