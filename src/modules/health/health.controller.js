import mongoose from "mongoose";

const databaseStates = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

export function getHealth(_request, response) {
  const database = databaseStates[mongoose.connection.readyState] ?? "unknown";

  response.status(200).json({
    success: true,
    data: {
      service: "dump-party-backend",
      status: "ok",
      database,
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
}

