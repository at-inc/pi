import type { BedrockRuntimeClientConfig } from "@aws-sdk/client-bedrock-runtime";
import { expect, vi } from "vitest";
import type { BedrockOptions } from "../../src/api/bedrock-converse-stream.ts";
import { stream } from "../../src/compat.ts";
import type { Model } from "../../src/types.ts";

const calls = vi.hoisted((): BedrockRuntimeClientConfig[] => []);

vi.mock("@aws-sdk/client-bedrock-runtime", async (importOriginal) => ({
	...(await importOriginal()),
	BedrockRuntimeClient: class {
		constructor(config: BedrockRuntimeClientConfig) {
			calls.push(config);
		}

		send(): Promise<never> {
			return Promise.reject(new Error("mock send"));
		}
	},
}));

export async function captureClientConfig(model: Model<"bedrock-converse-stream">, options: BedrockOptions = {}) {
	calls.length = 0;
	await stream(
		model,
		{ messages: [{ role: "user", content: "hello", timestamp: Date.now() }] },
		{ cacheRetention: "none", ...options },
	).result();
	expect(calls).toHaveLength(1);
	return calls[0];
}
