import { describe, expect, it } from "vitest";
import { getModel, getModels, getSupportedThinkingLevels } from "../src/compat.ts";
import { getLegacyAnthropicModel } from "./fixtures/legacy-anthropic-models.ts";
import { generateModelsFixture } from "./generate-models-fixture.ts";

describe("getSupportedThinkingLevels", () => {
	it("includes max but not xhigh for Anthropic Opus 4.6 on anthropic-messages API", () => {
		const model = getLegacyAnthropicModel("claude-opus-4-6");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("max");
		expect(getSupportedThinkingLevels(model!)).not.toContain("xhigh");
	});

	it("includes xhigh and max for Anthropic Opus 4.8 on anthropic-messages API", () => {
		const model = getLegacyAnthropicModel("claude-opus-4-8");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("xhigh");
		expect(getSupportedThinkingLevels(model!)).toContain("max");
	});

	it("includes xhigh and max for Anthropic Opus 5 on anthropic-messages API", () => {
		const model = getLegacyAnthropicModel("claude-opus-5");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("xhigh");
		expect(getSupportedThinkingLevels(model!)).toContain("max");
	});

	it("includes Claude Opus 5.5 with its always-on effort levels and official pricing", () => {
		const model = getModel("anthropic", "claude-opus-5-5");
		expect(model).toMatchObject({
			cost: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
			contextWindow: 1_000_000,
			maxTokens: 128_000,
			compat: {
				forceAdaptiveThinking: true,
				supportsMidConvoEffort: true,
				supportsMidConvoSystemMessages: true,
				supportsMidConvoToolChanges: true,
			},
		});
		expect(getSupportedThinkingLevels(model)).toEqual(["low", "medium", "high", "xhigh", "max"]);
	});

	it("includes Claude Sonnet 5.5 with managed effort levels and official pricing", () => {
		const model = getModel("anthropic", "claude-sonnet-5-5");
		expect(model).toMatchObject({
			cost: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
			contextWindow: 1_000_000,
			maxTokens: 128_000,
			compat: {
				forceAdaptiveThinking: true,
				supportsMidConvoEffort: true,
				supportsMidConvoSystemMessages: true,
				supportsMidConvoToolChanges: true,
				supportsTemperature: false,
			},
		});
		expect(getSupportedThinkingLevels(model)).toEqual(["low", "medium", "high", "xhigh", "max"]);
	});

	it("includes max but not xhigh for Anthropic Sonnet 4.6 on anthropic-messages API", () => {
		const model = getLegacyAnthropicModel("claude-sonnet-4-6");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("max");
		expect(getSupportedThinkingLevels(model!)).not.toContain("xhigh");
	});

	it("includes xhigh and max for Anthropic Sonnet 5 on anthropic-messages API", () => {
		const model = getLegacyAnthropicModel("claude-sonnet-5");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("xhigh");
		expect(getSupportedThinkingLevels(model!)).toContain("max");
	});

	it("includes xhigh and max but not off for Anthropic Claude Fable 5 on anthropic-messages API", () => {
		const model = getLegacyAnthropicModel("claude-fable-5");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("xhigh");
		expect(getSupportedThinkingLevels(model!)).toContain("max");
		expect(getSupportedThinkingLevels(model!)).not.toContain("off");
	});

	it("does not include xhigh or max for Claude Sonnet 4.5", () => {
		const model = getLegacyAnthropicModel("claude-sonnet-4-5");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).not.toContain("xhigh");
		expect(getSupportedThinkingLevels(model!)).not.toContain("max");
	});

	it.each([
		"gpt-5.6-sol",
		"gpt-5.6-terra",
		"gpt-5.6-luna",
		"gpt-6-astra",
		"gpt-6-sol",
		"gpt-6-luna",
		"gpt-6.1-sol",
		"gpt-6.1-terra",
		"gpt-6.2-astra",
		"gpt-6.2-sol",
		"gpt-6.3-astra",
	] as const)("includes xhigh for openai-codex %s models", (modelId) => {
		const model = getModel("openai-codex", modelId);
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("xhigh");
	});

	it.each(["gpt-5.6-sol", "gpt-5.6-terra", "gpt-5.6-luna", "gpt-6-sol", "gpt-6-luna", "gpt-6.1-terra"] as const)(
		"includes xhigh and max for OpenAI %s models",
		(modelId) => {
			const model = getModel("openai", modelId);
			expect(model).toBeDefined();
			expect(getSupportedThinkingLevels(model!)).toEqual(["off", "low", "medium", "high", "xhigh", "max"]);
		},
	);

	it("includes xhigh and max but not off or minimal for OpenAI GPT-6 Astra", () => {
		const model = getModel("openai", "gpt-6-astra");
		expect(model).toBeDefined();
		expect(model).toMatchObject({
			id: "gpt-6-astra",
			name: "GPT-6 Astra",
			contextWindow: 272000,
			maxTokens: 128000,
			cost: {
				input: 10,
				output: 50,
				cacheRead: 1,
				cacheWrite: 12.5,
				tiers: [
					{
						inputTokensAbove: 272000,
						input: 20,
						output: 75,
						cacheRead: 2,
						cacheWrite: 25,
					},
				],
			},
			thinkingLevelMap: {
				off: null,
				minimal: null,
				xhigh: "xhigh",
				max: "max",
			},
			compat: {
				supportsToolSearch: true,
				supportsAdditionalTools: true,
				supportsExplicitPromptCacheMode: true,
			},
		});
		expect(getSupportedThinkingLevels(model!)).toEqual(["low", "medium", "high", "xhigh", "max"]);
		const azureModel = getModel("azure", "gpt-6-astra");
		expect(azureModel?.contextWindow).toBe(1050000);
		expect(getSupportedThinkingLevels(azureModel!)).toEqual(["low", "medium", "high", "xhigh", "max"]);
	});

	it("includes xhigh and max but not off or minimal for openai-codex GPT-6 Astra", () => {
		const model = getModel("openai-codex", "gpt-6-astra");
		expect(model).toBeDefined();
		expect(model).toMatchObject({
			id: "gpt-6-astra",
			name: "GPT-6 Astra",
			contextWindow: 272000,
			maxTokens: 128000,
			thinkingLevelMap: {
				off: null,
				minimal: null,
				xhigh: "xhigh",
				max: "max",
			},
			compat: {
				supportsToolSearch: true,
				supportsAdditionalTools: true,
			},
		});
		expect(getSupportedThinkingLevels(model!)).toEqual(["low", "medium", "high", "xhigh", "max"]);
	});

	// OpenAI and Codex reject reasoning.effort "none" for GPT-6.1 Sol and GPT-6.2.
	it.each(["gpt-6.1-sol", "gpt-6.2-astra", "gpt-6.2-sol"] as const)("does not support off for %s", (modelId) => {
		const expected = {
			openai: ["low", "medium", "high", "xhigh", "max"],
			azure: ["low", "medium", "high", "xhigh", "max"],
			"openai-codex": ["minimal", "low", "medium", "high", "xhigh", "max"],
		} as const;
		for (const [provider, levels] of Object.entries(expected)) {
			const model = getModel(provider as keyof typeof expected, modelId);
			expect(model).toBeDefined();
			expect(getSupportedThinkingLevels(model!)).toEqual(levels);
			expect(model!.thinkingLevelMap?.off).toBeNull();
		}
	});

	// OpenAI's model docs: the API rejects reasoning.effort "none" for GPT-6.2 Astra and Sol and GPT-6.3 Astra.
	it.each(["gpt-6.2-astra", "gpt-6.2-sol", "gpt-6.3-astra"] as const)(
		"does not support off or minimal for %s",
		(modelId) => {
			for (const provider of ["openai", "azure"] as const) {
				const model = getModel(provider, modelId);
				expect(model).toBeDefined();
				expect(getSupportedThinkingLevels(model!)).toEqual(["low", "medium", "high", "xhigh", "max"]);
			}
			const codexModel = getModel("openai-codex", modelId);
			expect(codexModel!.thinkingLevelMap?.off).toBeNull();
			expect(codexModel!.thinkingLevelMap?.minimal).toBe("low");
		},
	);

	// GPT-6.1 Terra accepts reasoning.effort "none" but, like GPT-6.1 Sol, rejects "minimal".
	it("supports off but not minimal for GPT-6.1 Terra", () => {
		for (const provider of ["openai", "azure", "openai-codex"] as const) {
			const model = getModel(provider, "gpt-6.1-terra");
			expect(model).toBeDefined();
			expect(model!.thinkingLevelMap?.off).toBe("none");
			expect(model!.thinkingLevelMap?.minimal).toBe(provider === "openai-codex" ? "low" : null);
		}
	});

	it.each([
		["gpt-6-sol", { input: 2, output: 10, cacheRead: 0.2, cacheWrite: 2.5 }, 272000],
		["gpt-6-luna", { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 }, 272000],
		// Codex serves GPT-6.1 Sol with a 500K default context window (#10840)
		["gpt-6.1-sol", { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 }, 500000],
		["gpt-6.1-terra", { input: 1, output: 5, cacheRead: 0.05, cacheWrite: 1.25 }, 500000],
		["gpt-6.2-astra", { input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 }, 272000],
		["gpt-6.2-sol", { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 }, 500000],
		["gpt-6.3-astra", { input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 }, 272000],
	] as const)("includes official metadata for OpenAI and Codex %s", (modelId, cost, codexContextWindow) => {
		for (const provider of ["openai", "openai-codex"] as const) {
			const model = getModel(provider, modelId);
			expect(model).toMatchObject({
				input: ["text", "image"],
				cost: {
					...cost,
					tiers: [
						{
							inputTokensAbove: 272000,
							input: cost.input * 2,
							output: cost.output * 1.5,
							cacheRead: cost.cacheRead * 2,
							cacheWrite: cost.cacheWrite * 2,
						},
					],
				},
				contextWindow: provider === "openai-codex" ? codexContextWindow : 272000,
				maxTokens: 128000,
				compat: {
					supportsAdditionalTools: true,
					supportsMidConvoSystemMessages: true,
					supportsOpenAIGrammarTools: true,
					supportsToolSearch: true,
				},
			});
		}
	});

	it.each([
		["gpt-6.1-sol", 500000],
		["gpt-6.2-astra", 272000],
		["gpt-6.2-sol", 500000],
		["gpt-6.3-astra", 272000],
		["gpt-6-astra", 272000],
		["gpt-6-sol", 272000],
		["gpt-6-luna", 272000],
		["gpt-5.6-sol", 272000],
		["gpt-5.6-terra", 272000],
		["gpt-5.6-luna", 272000],
	] as const)("uses the model-specific Codex context window for %s", (modelId, contextWindow) => {
		expect(getModel("openai-codex", modelId)).toMatchObject({ contextWindow, maxTokens: 128000 });
	});

	it.each(["gpt-5.5", "gpt-5.3-codex-spark"])("does not advertise retired Codex model %s", (modelId) => {
		expect(getModels("openai-codex").map((model) => model.id)).not.toContain(modelId);
		expect(generateModelsFixture({})["openai-codex"]).not.toHaveProperty(modelId);
	});

	it.each([
		"gpt-6-astra",
		"gpt-6-luna",
		"gpt-6-sol",
		"gpt-6.1-sol",
		"gpt-6.1-terra",
		"gpt-6.2-astra",
		"gpt-6.2-sol",
		"gpt-6.3-astra",
	] as const)("uses the Azure Foundry 1.05M context window for %s", (modelId) => {
		expect(getModel("azure", modelId)?.contextWindow).toBe(1050000);
	});

	it("includes only medium/high/xhigh for OpenAI GPT-5.5 Pro", () => {
		const model = getModel("openai", "gpt-5.5-pro");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["medium", "high", "xhigh"]);
	});

	it("includes only medium/high/xhigh for OpenRouter GPT-5.5 Pro", () => {
		const model = getModel("openrouter", "openai/gpt-5.5-pro");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["medium", "high", "xhigh"]);
	});

	it("includes low/high/max plus off for DeepSeek V4.1 Flash on the DeepSeek provider", () => {
		const model = getModel("deepseek", "deepseek-flash");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["off", "low", "high", "max"]);
	});

	it("includes low/high/max plus off for DeepSeek V4 Flash on opencode-go", () => {
		const catalog = generateModelsFixture({
			"opencode-go": {
				models: {
					"deepseek-v4-flash": {
						id: "deepseek-v4-flash",
						type: "chat",
						name: "DeepSeek V4 Flash",
						modalities: { input: ["text"], output: ["text"] },
						capabilities: { tools: { supported: true }, reasoning: { supported: true } },
						api: { "chat-completions": { base_url: "https://opencode.ai/zen/go/v1" } },
					},
				},
			},
		});
		const model = catalog["opencode-go"]["deepseek-v4-flash"];
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["off", "low", "high", "max"]);
	});

	it("preserves low/high/max metadata for DeepSeek V4.1 Flash on OpenRouter", () => {
		const model = getModel("openrouter", "deepseek/deepseek-v4.1-flash");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["off", "low", "high", "max"]);
	});

	it("preserves low/high/max metadata for DeepSeek V4.1 Flash on opencode-go", () => {
		const model = getModel("opencode-go", "deepseek-v4.1-flash");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["low", "high", "max"]);
	});

	it("excludes thinking off for Moonshot Kimi K2.7 Code models", () => {
		const cases = [getModel("moonshotai", "kimi-k2.7-code"), getModel("moonshotai-cn", "kimi-k2.7-code")];

		for (const model of cases) {
			expect(model).toBeDefined();
			expect(getSupportedThinkingLevels(model!)).toEqual(["minimal", "low", "medium", "high"]);
		}
	});

	it.each(["moonshotai", "moonshotai-cn"] as const)("uses the verified effort options for %s Kimi K3", (provider) => {
		const model = getModel(provider, "kimi-k3");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["low", "high", "max"]);
	});

	it("includes only low, high, max for Kimi Coding K3", () => {
		const model = getModel("kimi-coding", "k3");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["low", "high", "max"]);
	});

	it("excludes off for always-thinking Kimi Coding Highspeed", () => {
		const model = getModel("kimi-coding", "kimi-for-coding-highspeed");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).not.toContain("off");
	});

	it("includes only high for OpenCode Grok Build", () => {
		const model = getModel("opencode", "grok-build-0.1");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["high"]);
	});

	it("includes only high/xhigh plus off for DeepSeek V4 Flash on OpenRouter", () => {
		const model = getModel("openrouter", "deepseek/deepseek-v4-flash");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["off", "high", "xhigh"]);
	});

	it("includes max but not xhigh for OpenRouter Opus 4.6 (openai-completions API)", () => {
		const model = getModel("openrouter", "anthropic/claude-opus-4.6");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("max");
		expect(getSupportedThinkingLevels(model!)).not.toContain("xhigh");
	});

	it("includes xhigh and max for Bedrock Claude Opus 5", () => {
		const model = getModel("amazon-bedrock", "global.anthropic.claude-opus-5");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("xhigh");
		expect(getSupportedThinkingLevels(model!)).toContain("max");
	});

	it("includes xhigh but not off or max for xAI Grok 4.6", () => {
		const model = getModel("xai", "grok-4.6");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toEqual(["low", "medium", "high", "xhigh"]);
	});

	it("includes xhigh and max but not off for Bedrock Claude Fable 5", () => {
		const model = getModel("amazon-bedrock", "global.anthropic.claude-fable-5");
		expect(model).toBeDefined();
		expect(getSupportedThinkingLevels(model!)).toContain("xhigh");
		expect(getSupportedThinkingLevels(model!)).toContain("max");
		expect(getSupportedThinkingLevels(model!)).not.toContain("off");
	});
});
