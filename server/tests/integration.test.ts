import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

let mongod: MongoMemoryServer;
let app: ReturnType<(typeof import("../src/app.js"))["createApp"]>;

const MOCK_AQ_PAYLOAD = {
  latitude: 28.61,
  longitude: 77.21,
  timezone: "Asia/Kolkata",
  current: {
    time: "2026-12-07T07:00",
    us_aqi: 236,
    european_aqi: 82,
    pm2_5: 89.5,
    pm10: 102.4,
    nitrogen_dioxide: 24,
    ozone: 55,
  },
  hourly: {
    time: ["2026-12-07T07:00", "2026-12-07T15:00"],
    pm2_5: [89.5, 28.0],
    pm10: [102.4, 42.0],
    us_aqi: [236, 85],
  },
};

const MOCK_WX_PAYLOAD = {
  timezone: "Asia/Kolkata",
  current: {
    time: "2026-12-07T07:00",
    temperature_2m: 13.5,
    relative_humidity_2m: 78,
    wind_speed_10m: 5.2,
    wind_direction_10m: 310,
  },
};

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  process.env.GEMINI_API_KEY = "";
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: "breathewise_test" });
  const { createApp } = await import("../src/app.js");
  app = createApp();
});

afterAll(async () => {
  vi.restoreAllMocks();
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("API Integration Tests", () => {
  it("GET /api/health returns 200 with DB connected and Helmet security headers", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.db.connected).toBe(true);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("handles malformed JSON (400) and unknown routes (404) cleanly", async () => {
    const badJson = await request(app)
      .put("/api/profiles/test-client-1")
      .set("Content-Type", "application/json")
      .send("{invalid");
    expect(badJson.status).toBe(400);
    expect(badJson.body.error.code).toBe("INVALID_JSON");

    const notFound = await request(app).get("/api/unknown-route");
    expect(notFound.status).toBe(404);
    expect(notFound.body.error.code).toBe("ROUTE_NOT_FOUND");
  });

  it("returns 503 without fabricating AQI when Open-Meteo is unreachable, then caches valid data", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network down")));
    const failRes = await request(app).get("/api/environment/current?lat=28.61&lon=77.21");
    expect(failRes.status).toBe(503);
    expect(failRes.body.error.code).toBe("ENVIRONMENTAL_UPSTREAM_UNAVAILABLE");

    const fetchMock = vi.fn(async (url: string) => {
      const payload = String(url).includes("air-quality-api")
        ? MOCK_AQ_PAYLOAD
        : MOCK_WX_PAYLOAD;
      return new Response(JSON.stringify(payload), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = await request(app).get(
      "/api/environment/current?lat=28.6139&lon=77.2090&name=New%20Delhi"
    );
    expect(first.status).toBe(200);
    expect(first.body.current.aqi).toBe(236);
    expect(first.body.provenance.isCached).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const second = await request(app).get(
      "/api/environment/current?lat=28.6139&lon=77.2090&name=New%20Delhi"
    );
    expect(second.status).toBe(200);
    expect(second.body.provenance.isCached).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("validates invalid coordinates with 400", async () => {
    const res = await request(app).get("/api/environment/current?lat=999&lon=77");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("supports profile CRUD, privacy coordinate rounding, advisor persona differentiation, impact, community, and cascade delete", async () => {
    const studentId = "integ-student-1";
    const seniorId = "integ-senior-1";

    // Empty session profile returns 200 { profile: null }
    const emptyLookup = await request(app).get(`/api/profiles/${studentId}`);
    expect(emptyLookup.status).toBe(200);
    expect(emptyLookup.body.profile).toBeNull();

    // Presets
    const sRes = await request(app)
      .post(`/api/profiles/${studentId}/preset`)
      .send({ preset: "student" });
    expect(sRes.status).toBe(200);
    expect(sRes.body.profile.location.latitude).toBe(28.61);

    const srRes = await request(app)
      .post(`/api/profiles/${seniorId}/preset`)
      .send({ preset: "senior" });
    expect(srRes.status).toBe(200);

    // Advisor persona differentiation (uses cached New Delhi snapshot from prior test)
    const advStudent = await request(app)
      .post("/api/advisor/recommend")
      .send({ clientId: studentId });
    const advSenior = await request(app)
      .post("/api/advisor/recommend")
      .send({ clientId: seniorId });

    expect(advStudent.status).toBe(200);
    expect(advSenior.status).toBe(200);
    expect(advStudent.body.response.recommendations[0].title).toContain("motorcycle");
    expect(advSenior.body.response.recommendations[0].title).toContain("Vulnerable Household");

    // Impact logging
    const logRes = await request(app).post("/api/impact/logs").send({
      clientId: studentId,
      actionType: "car_to_metro",
      quantity: 10,
    });
    expect(logRes.status).toBe(201);

    const sumRes = await request(app).get(`/api/impact/summary/${studentId}`);
    expect(sumRes.status).toBe(200);
    expect(sumRes.body.summary.emissionsAvoided.co2eKg).toBe(1.36);

    // Community toggle, contribute & zero PII check
    const toggleRes = await request(app)
      .post("/api/community/challenges/winter-metro-carpool-week/toggle")
      .send({ clientId: studentId });
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.joined).toBe(true);

    const ovRes = await request(app).get(`/api/community/overview?clientId=${seniorId}`);
    expect(ovRes.status).toBe(200);
    expect(JSON.stringify(ovRes.body)).not.toContain(studentId);
    expect(ovRes.body.aggregateSummary.activeParticipants).toBe(1);

    // Cascade delete cleans profile + action logs + sessions + community participation
    const delRes = await request(app).delete(`/api/profiles/${studentId}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);

    const afterDelImpact = await request(app).get(`/api/impact/summary/${studentId}`);
    expect(afterDelImpact.body.summary.totalActions).toBe(0);

    const afterDelCommunity = await request(app).get(`/api/community/overview`);
    expect(afterDelCommunity.body.aggregateSummary.activeParticipants).toBe(0);
  });
});
