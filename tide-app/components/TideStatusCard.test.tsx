import React from "react";
import { render } from "@testing-library/react-native";
import TideStatusCard from "./TideStatusCard";

describe("TideStatusCard", () => {
  it("shows the next high tide and countdown", async () => {
    const { getByText } = await render(
      <TideStatusCard
        status={{
          direction: "rising",
          next: {
            type: "HIGH",
            time: "2026-12-06T12:00:00+08:00",
            height: 1.2,
          },
        }}
        direction="rising"
        nowMs={new Date("2026-12-06T11:30:00+08:00").getTime()}
      />
    );

    expect(getByText("Tide is rising")).toBeTruthy();
    expect(getByText(/Next: High tide/)).toBeTruthy();
  });

  it("shows unavailable direction when prediction data is missing", async () => {
    const { getByText } = await render(
      <TideStatusCard status={null} direction={null} nowMs={Date.now()} />
    );

    expect(getByText("Tide direction unavailable")).toBeTruthy();
  });
});
