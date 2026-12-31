import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getModel } from "../src/compat.ts";
import type { ClientIdentity } from "../src/utils/identity.ts";
import { PI_AI_VERSION } from "../src/utils/version.ts";
import { captureClientConfig } from "./fixtures/bedrock-client.ts";

async function customUserAgent(identity?: ClientIdentity) {
	const model = getModel("amazon-bedrock", "us.anthropic.claude-opus-4-8");
	return (await captureClientConfig(model, { identity })).customUserAgent;
}

beforeEach(() => {
	vi.stubEnv("AWS_REGION", "us-east-1");
});

afterEach(() => {
	vi.unstubAllEnvs();
});

describe("bedrock user agent", () => {
	it("appends pi and its version to the AWS SDK user agent, never the client token", async () => {
		expect(await customUserAgent()).toEqual([["pi", PI_AI_VERSION]]);
		expect(await customUserAgent({ version: "9.9.9", client: "pi-coding-agent" })).toEqual([["pi", "9.9.9"]]);
		expect(await customUserAgent({ userAgent: "short", client: "pi-durable" })).toEqual([["pi"]]);
	});

	it("passes a custom user agent unchanged", async () => {
		expect(await customUserAgent({ userAgent: { custom: "acme/1.0" }, client: "pi-coding-agent" })).toBe("acme/1.0");
	});
});
