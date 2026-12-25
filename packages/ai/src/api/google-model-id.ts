// Google model ID checks, free of dependencies so the catalog generator can import them without built packages.
// They miss unknown Gemini IDs without a version, so the built-in catalog combines them with models.dev's
// thinking levels to set the compat flags (thinkingConfig, requiresToolCallId, supportsStrictMode) on every Google
// model. The API code (google-shared.ts) falls back to them only for models without the flags, such as models.json
// entries. That fallback is temporary: removing it is a breaking change for models.json users of Gemini 3+, who then
// set the flags themselves.

/** Whether the model ID names a model that takes `thinkingLevel`: Gemini 3 Pro or Flash, Gemini 4+, Gemma 4. */
export function usesThinkingLevelById(modelId: string): boolean {
	const id = modelId.toLowerCase();
	return (
		// Match Gemini 3 Pro/Flash IDs with or without a minor version, such as
		// gemini-3-flash-preview, gemini-3.1-pro-preview, and gemini-3.8-flash.
		/gemini-3(?:\.\d+)?-(?:pro|flash)/.test(id) ||
		// Match Gemini 4 and later, such as gemini-4-argon (#10890).
		(getGeminiMajorVersion(id) ?? 0) >= 4 ||
		id === "gemini-flash-latest" ||
		id === "gemini-flash-lite-latest" ||
		// Match both hosted Gemma 4 naming forms: gemma-4-* and gemma4-*.
		/gemma-?4/.test(id)
	);
}

/** Whether the model ID names Gemini 3 or later by its version, such as gemini-3.1-pro or vendor-gemini-4-argon. */
export function isGemini3OrLaterById(modelId: string): boolean {
	return (getGeminiMajorVersion(modelId) ?? 0) >= 3;
}

/** The Gemini feature version, including Helium's Gemini 4 behavior; undefined without a known version. */
export function getGeminiMajorVersion(modelId: string): number | undefined {
	const id = modelId.toLowerCase();
	if (id === "gemini-helium") return 4;
	// Unanchored: some hosts prefix the ID, e.g. randomprefix-gemini-4-argon (#12321).
	const match = id.match(/gemini(?:-live)?-(\d+)/);
	if (!match) return undefined;
	return Number.parseInt(match[1], 10);
}
