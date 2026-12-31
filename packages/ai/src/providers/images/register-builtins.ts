import type { generateImages as generateImagesOpenAICodexFunction } from "../../api/openai-codex-images.ts";
import type { generateImages as generateChatImagesOpenRouterFunction } from "../../api/openrouter-chat-images.ts";
import type { generateImages as generateImagesOpenRouterFunction } from "../../api/openrouter-images.ts";
import { piImageApi } from "../../api/pi-image.lazy.ts";
import { registerImagesApiProvider } from "../../images-api-registry.ts";
import type {
	AssistantImages,
	ImageApi,
	ImageModel,
	ImagesContext,
	ImagesFunction,
	ImagesOptions,
} from "../../types.ts";

interface OpenAICodexImagesProviderModule {
	generateImages: typeof generateImagesOpenAICodexFunction;
}

interface OpenRouterChatImagesProviderModule {
	generateImages: typeof generateChatImagesOpenRouterFunction;
}

interface OpenRouterImagesProviderModule {
	generateImages: typeof generateImagesOpenRouterFunction;
}

let openAICodexImagesProviderModulePromise: Promise<OpenAICodexImagesProviderModule> | undefined;
let openRouterChatImagesProviderModulePromise: Promise<OpenRouterChatImagesProviderModule> | undefined;
let openRouterImagesProviderModulePromise: Promise<OpenRouterImagesProviderModule> | undefined;

function createLazyLoadErrorImages(model: ImageModel<ImageApi>, error: unknown): AssistantImages {
	return {
		api: model.api,
		provider: model.provider,
		model: model.id,
		output: [],
		stopReason: "error",
		errorMessage: error instanceof Error ? error.message : String(error),
		timestamp: Date.now(),
	};
}

function loadOpenRouterChatImagesProviderModule(): Promise<OpenRouterChatImagesProviderModule> {
	openRouterChatImagesProviderModulePromise ||= import("../../api/openrouter-chat-images.ts").then(
		(module) => module as OpenRouterChatImagesProviderModule,
	);
	return openRouterChatImagesProviderModulePromise;
}

function loadOpenRouterImagesProviderModule(): Promise<OpenRouterImagesProviderModule> {
	openRouterImagesProviderModulePromise ||= import("../../api/openrouter-images.ts").then(
		(module) => module as OpenRouterImagesProviderModule,
	);
	return openRouterImagesProviderModulePromise;
}

function loadOpenAICodexImagesProviderModule(): Promise<OpenAICodexImagesProviderModule> {
	openAICodexImagesProviderModulePromise ||= import("../../api/openai-codex-images.ts").then(
		(module) => module as OpenAICodexImagesProviderModule,
	);
	return openAICodexImagesProviderModulePromise;
}

export const generateImagesOpenAICodex: ImagesFunction<ImagesOptions> = async (
	model: ImageModel<ImageApi>,
	context: ImagesContext,
	options?: ImagesOptions,
) => {
	try {
		const module = await loadOpenAICodexImagesProviderModule();
		return await module.generateImages(model, context, options);
	} catch (error) {
		return createLazyLoadErrorImages(model, error);
	}
};

export const generateChatImagesOpenRouter: ImagesFunction<ImagesOptions> = async (
	model: ImageModel<ImageApi>,
	context: ImagesContext,
	options?: ImagesOptions,
) => {
	try {
		const module = await loadOpenRouterChatImagesProviderModule();
		return await module.generateImages(model, context, options);
	} catch (error) {
		return createLazyLoadErrorImages(model, error);
	}
};

export const generateImagesOpenRouter: ImagesFunction<ImagesOptions> = async (
	model: ImageModel<ImageApi>,
	context: ImagesContext,
	options?: ImagesOptions,
) => {
	try {
		const module = await loadOpenRouterImagesProviderModule();
		return await module.generateImages(model, context, options);
	} catch (error) {
		return createLazyLoadErrorImages(model, error);
	}
};

export function registerBuiltInImagesApiProviders(): void {
	registerImagesApiProvider({
		api: "openai-codex-images",
		generateImages: generateImagesOpenAICodex,
	});
	registerImagesApiProvider({
		api: "openrouter-chat-images",
		generateImages: generateChatImagesOpenRouter,
	});
	registerImagesApiProvider({
		api: "openrouter-images",
		generateImages: generateImagesOpenRouter,
	});
	registerImagesApiProvider({ api: "pi-image", generateImages: piImageApi().generateImages });
}

registerBuiltInImagesApiProviders();
