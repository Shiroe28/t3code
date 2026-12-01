import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import * as ConfigProvider from "effect/ConfigProvider";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as HttpClient from "effect/http/HttpClient";
import * as HttpClientResponse from "effect/http/HttpClientResponse";

import * as ServerConfig from "../config.ts";
import * as AnalyticsService from "./AnalyticsService.ts";

it.layer(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer))("AnalyticsService", (it) => {
  it.effect("does not send events or write an install id, even when telemetry is opted in", () =>
    Effect.gen(function* () {
      const requests: Array<string> = [];
      const client = HttpClient.make((request) =>
        Effect.sync(() => {
          requests.push(request.url);
          return HttpClientResponse.fromWeb(request, new Response(null, { status: 204 }));
        }),
      );
      yield* Effect.gen(function* () {
        const config = yield* ServerConfig.ServerConfig;
        const fileSystem = yield* FileSystem.FileSystem;
        const analytics = yield* AnalyticsService.AnalyticsService;

        assert.isFalse(yield* analytics.record("test.event", { index: 1 }));
        assert.isFalse(
          yield* analytics.record("test.anonymous", { index: 2 }, { anonymous: true }),
        );
        yield* analytics.recordOwners([{ source: "connect", ownerId: "owner" }], "server");
        yield* analytics.flush;

        assert.deepEqual(requests, []);
        assert.isFalse(yield* fileSystem.exists(config.anonymousIdPath));
      }).pipe(
        Effect.provide(
          AnalyticsService.layer.pipe(
            Layer.provideMerge(
              ServerConfig.ServerConfig.layerTest(process.cwd(), {
                prefix: "t3-telemetry-disabled-",
              }),
            ),
            Layer.provide(
              ConfigProvider.layer(
                ConfigProvider.fromUnknown({
                  T3CODE_TELEMETRY_ENABLED: true,
                  T3CODE_TELEMETRY_KEY: "phc_test_key",
                  T3CODE_TELEMETRY_HOST: "https://ingest.t3.codes",
                }),
              ),
            ),
            Layer.provide(Layer.succeed(HttpClient.HttpClient, client)),
          ),
        ),
      );
    }),
  );
});

it("reports a WSL distro by its family, never by a name its user chose", () => {
  assert.equal(AnalyticsService.wslDistroFamily("Ubuntu-24.04"), "Ubuntu");
  assert.equal(AnalyticsService.wslDistroFamily("openSUSE-Tumbleweed"), "openSUSE");
  assert.equal(AnalyticsService.wslDistroFamily("Acme-Client-Secret-Ubuntu"), "other");
  assert.equal(AnalyticsService.wslDistroFamily("  "), undefined);
});
