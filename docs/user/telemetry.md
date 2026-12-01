# Product usage data and diagnostics

This build does not send product usage events, install IDs, or client device IDs to `ingest.t3.codes`, PostHog, or Axiom. `T3CODE_TELEMETRY_ENABLED` does not turn that back on, and the server does not write an anonymous install id to disk.

Prompts, responses, file contents, and credentials stay on the machine (unless you explicitly approve an [agent feedback](#agent-feedback) card with conversation text attached).

## Product usage events

The analytics sender is a no-op. It does not contact `ingest.t3.codes` and it does not keep a hashed install id.

## Disable telemetry

Telemetry is already off. These variables are ignored for product analytics in this build:

- **Server / CLI**: `T3CODE_TELEMETRY_ENABLED` and `DO_NOT_TRACK`.
- **Desktop app**: the same variables in your shell profile or user environment.
- **Managed policy**: `"telemetry": false` in [managed policy](./managed-policy.md#other-capabilities) is unnecessary for product analytics here.
- **Mobile app**: connection traces are not given an Axiom URL unless you set `EXPO_PUBLIC_OTLP_TRACES_URL` yourself. **Settings → About T3 Code → Diagnostics** still controls any traces you configure.

## Relay connection diagnostics

T3 Connect is not started unless `T3CODE_ALLOW_UNENCRYPTED_RELAY=1`. The relay terminates TLS on T3-operated infrastructure and does not encrypt payloads end to end, so this build leaves it off. Publish agent activity stays off with it.

If you turn the relay on, it can send connection timings, request paths, environment/thread IDs, and error types (no addresses, logs, or stack frames). `T3CODE_OTEL_SDK_DISABLED` / `OTEL_SDK_DISABLED` still stop those traces.

## Agent feedback

Optional tool for agents to report T3 Code bugs or missing capabilities. Configure in **Settings → Labs → Agent feedback**:

- **Off** (default): Feedback tools and `t3 feedback` are disabled.
- **When I ask**: Agents submit a report only when you ask, shown as an interactive approval card before anything leaves your machine.
- **Automatic**: Also sends minimal automated reports (problem kind + tool/command name only—no text or conversation) when an agent hits a T3 tool failure; enables `t3 feedback` CLI reporting (up to 10/hour).

Approval cards show exact payloads (expected/actual/workaround, turn outline with no text, and optional **Include the conversation** up to 16 KB). File paths, usernames, hostnames, git remotes, and secret-like strings are scrubbed before saving, and reports use one-off random IDs. Inspect local reports with `t3 feedback list [--json]`.

## Agent activity for mobile notifications

**Settings → Sharing & access → Publish agent activity** would send project/thread titles, model names, and turn status to the T3 Connect relay for [mobile notifications and live activities](./mobile-notifications.md). This build does not publish that activity unless `T3CODE_ALLOW_UNENCRYPTED_RELAY=1`.

## Export diagnostics to your own OpenTelemetry receiver

Open **Settings → Maintenance → Diagnostics** (per environment) and enter OTLP HTTP endpoints (e.g. `http://localhost:4318/v1/traces`), save, and restart the server. Use **Test** to verify connectivity.

`T3CODE_OTLP_*_URL` and standard `OTEL_EXPORTER_OTLP_*` env vars override saved settings (use `T3CODE_OTLP_HEADERS` / `T3CODE_OTLP_PROTOCOL=http/protobuf` or the standard `OTEL_EXPORTER_OTLP_*` equivalents for auth and protobuf).
