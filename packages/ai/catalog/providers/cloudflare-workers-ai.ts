import { getStaticClassifierModels } from "../../scripts/classifier-model-data.ts";
import { CLOUDFLARE_WORKERS_AI_BASE_URL, CLOUDFLARE_WORKERS_AI_REST_BASE_URL } from "../../src/api/cloudflare.ts";
import type { ClassifierModel } from "../../src/types.ts";
import { defineProvider, modelsDevClassifiers, modelsDevModels, type ProviderContext } from "../define.ts";

// Images per request each Clef model accepts, which models.dev does not carry: `images.maxItems` in the
// model pages' input schema. Clef Omni also takes audio and video, which classifier contexts do not carry.
// https://developers.cloudflare.com/workers-ai/models/clef-2/, https://developers.cloudflare.com/workers-ai/models/clef/,
// https://developers.cloudflare.com/workers-ai/models/clef-flash/, https://developers.cloudflare.com/workers-ai/models/clef-omni/
const CLEF_MAX_IMAGES: Record<string, number> = {
	"@cf/cloudflare/clef-2": 32,
	"@cf/cloudflare/clef": 4,
	"@cf/cloudflare/clef-flash": 4,
	"@cf/cloudflare/clef-omni": 4,
};

/** Clef models from models.dev. They take PNG, JPEG, or WebP images as an `images` list of data URLs. */
function clefModels(ctx: ProviderContext): ClassifierModel<"cloudflare-workers-ai-system-one">[] {
	return modelsDevClassifiers(ctx, "cloudflare-workers-ai", {
		api: "cloudflare-workers-ai-system-one",
		protocol: "workers-ai-run",
		// models.dev lists the full /ai/run URL; the API appends "run" itself.
		baseUrl: CLOUDFLARE_WORKERS_AI_REST_BASE_URL,
		compat: { imageInput: "images" },
		map(model) {
			// Other decision models on Workers AI may take images in another form.
			if (!model.id.startsWith("@cf/cloudflare/clef")) return undefined;
			// models.dev lists 65,536; Cloudflare's page lists 64,000.
			if (model.id === "@cf/cloudflare/clef-omni") model.contextWindow = 64000;
			const maxPerRequest = CLEF_MAX_IMAGES[model.id];
			if (maxPerRequest) model.inputLimits = { images: { maxPerRequest } };
			return model;
		},
	});
}

// These models reject null content when an assistant message contains only tool calls.
const NON_NULL_ASSISTANT_CONTENT_MODELS = new Set([
	"@cf/ibm-granite/granite-4.0-h-micro",
	"@cf/meta/llama-3.3-70b-instruct-fp8-fast",
	"@cf/openai/gpt-oss-120b",
	"@cf/openai/gpt-oss-20b",
]);

export default defineProvider({
	id: "cloudflare-workers-ai",
	models: (ctx) =>
		modelsDevModels(ctx, "cloudflare-workers-ai", {
			api: "openai-completions",
			baseUrl: CLOUDFLARE_WORKERS_AI_BASE_URL,
			compat: { sendSessionAffinityHeaders: true },
			map(model) {
				if (NON_NULL_ASSISTANT_CONTENT_MODELS.has(model.id)) {
					model.compat = { ...model.compat, requiresNonNullAssistantContent: true };
				}
				return model;
			},
		}),
	classifiers: (ctx) => {
		const models = clefModels(ctx);
		for (const fallback of getStaticClassifierModels(ctx.providerId)) {
			if (!models.some((model) => model.id === fallback.id)) models.push(fallback);
		}
		return models;
	},
	compat: {
		"openai-completions": {
			supportsStore: false,
			supportsStrictMode: true,
			supportsLongCacheRetention: false,
		},
	},
});
