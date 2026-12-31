import { afterEach, describe, expect, it, vi } from "vitest";
import { getBuiltinModel } from "../src/providers/all.ts";
import { captureClientConfig } from "./fixtures/bedrock-client.ts";

describe("bedrock credential priority", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("prefers explicit and scoped profiles over ambient AWS access keys", async () => {
		vi.stubEnv("AWS_ACCESS_KEY_ID", "AKIAEXAMPLE");
		vi.stubEnv("AWS_SECRET_ACCESS_KEY", "secretexample");
		const model = getBuiltinModel("amazon-bedrock", "us.anthropic.claude-opus-4-8");

		let config = await captureClientConfig(model, { profile: "explicit-profile" });

		expect(config.profile).toBe("explicit-profile");
		expect(config.credentials).toBeUndefined();

		config = await captureClientConfig(model, { env: { AWS_PROFILE: "scoped-profile" } });

		expect(config.profile).toBe("scoped-profile");
		expect(config.credentials).toBeUndefined();
	});

	it("uses ambient AWS access keys when no profile is configured", async () => {
		vi.stubEnv("AWS_ACCESS_KEY_ID", "AKIAEXAMPLE");
		vi.stubEnv("AWS_SECRET_ACCESS_KEY", "secretexample");
		const model = getBuiltinModel("amazon-bedrock", "us.anthropic.claude-opus-4-8");

		const config = await captureClientConfig(model);

		expect(config.profile).toBeUndefined();
		expect(config.credentials).toEqual({
			accessKeyId: "AKIAEXAMPLE",
			secretAccessKey: "secretexample",
		});
	});

	// #12353: the proxy-aware credential chain must not replace explicit keys.
	it("keeps ambient AWS access keys when a proxy is set", async () => {
		vi.stubEnv("AWS_ACCESS_KEY_ID", "AKIAEXAMPLE");
		vi.stubEnv("AWS_SECRET_ACCESS_KEY", "secretexample");
		vi.stubEnv("HTTPS_PROXY", "http://127.0.0.1:9");
		const model = getBuiltinModel("amazon-bedrock", "us.anthropic.claude-opus-4-8");

		const config = await captureClientConfig(model);

		expect(config.credentials).toEqual({
			accessKeyId: "AKIAEXAMPLE",
			secretAccessKey: "secretexample",
		});
		expect(config.credentialDefaultProvider).toBeTypeOf("function");
	});

	it("uses ambient AWS access keys when only an ambient profile is set", async () => {
		vi.stubEnv("AWS_ACCESS_KEY_ID", "AKIAEXAMPLE");
		vi.stubEnv("AWS_SECRET_ACCESS_KEY", "secretexample");
		vi.stubEnv("AWS_PROFILE", "ambient-profile");
		const model = getBuiltinModel("amazon-bedrock", "us.anthropic.claude-opus-4-8");

		const config = await captureClientConfig(model);

		expect(config.profile).toBe("ambient-profile");
		expect(config.credentials).toEqual({
			accessKeyId: "AKIAEXAMPLE",
			secretAccessKey: "secretexample",
		});
	});
});
