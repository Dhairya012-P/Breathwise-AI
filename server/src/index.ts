import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./db/connect.js";

async function bootstrap() {
  const { mode } = await connectDatabase();
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(
      `[breathewise-api] listening on http://localhost:${env.PORT} (env=${env.NODE_ENV}, db=${mode})`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`[breathewise-api] received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((error) => {
  console.error("[breathewise-api] startup failed:", error);
  process.exit(1);
});
