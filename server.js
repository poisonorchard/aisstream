
import fs from "fs";
import WebSocket from "ws";
import express from "express";

const API_KEY = process.env.AISSTREAM_API_KEY;
const PORT = process.env.PORT || 3000;
const app = express();

let lastCSV = "MMSI,Latitude,Longitude,SOG,COG,Heading,Timestamp\n";

app.get("/ais.csv", (req, res) => {
  res.setHeader("Content-Type", "text/csv");
  res.send(lastCSV);
});

app.listen(PORT, () => console.log("Server running on port", PORT));

async function collectAIS5Minutes() {
  return new Promise((resolve) => {
    const url = "wss://stream.aisstream.io/v0/stream";

    const subscription = {

Apikey: API_KEY,
      BoundingBoxes: [[[-180, -90], [180, 90]]],
      FilterMessageTypes: ["PositionReport"]
    };

    const ws = new WebSocket(url);

    ws.on("open", () => ws.send(JSON.stringify(subscription)));

    ws.on("message", (msg) => {
      const data = JSON.parse(msg);

      if (data.Message && data.Message.PositionReport) {
        const p = data.Message.PositionReport;

        const row = [
          p.MMSI,
          p.Latitude,
          p.Longitude,
          p.SOG,
          p.COG,
          p.Heading,
          p.Time
        ].join(",");

        lastCSV += row + "\n";
      }
    });

    setTimeout(() => {
      ws.close();

resolve();
    }, 300000); // 5 minutes
  });
}

collectAIS5Minutes();
