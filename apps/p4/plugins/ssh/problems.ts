// What a failed SSH connection says to a person: in plain words with what to do (a refused sign-in naming the methods
// the host offers, a changed or untrusted host key, a missing daemon or agent, a master gone to the background), and
// ssh's, pi-env's or the agent's own words as the details the person may expand or copy. Never "exited N" as the
// message: an unknown failure says it couldn't connect, its words in the details. Used by Settings' last problem and
// by Test connection's failed steps.

import { isChordError, type MessageData, type Problem } from "@earendil-works/p4/v1";
import { MasterBackgrounded } from "./master.ts";
import { messages } from "./messages.ts";

/** The problem `error` is, a failure of an `ssh` connection or what prepares it. */
export function problemOf(error: unknown): Problem {
	const text = error instanceof Error ? error.message : String(error);
	return { message: messageOf(error, text), details: text.trim() };
}

/** The plain words for `error`, whose own words are `text`. */
function messageOf(error: unknown, text: string): MessageData {
	// A refusal of our own (a jump host, an earlier refusal) carries its message already.
	const own = isChordError(error)
		? (error.details as { readonly message?: MessageData } | undefined)?.message
		: undefined;
	if (own !== undefined) return own;
	if (error instanceof MasterBackgrounded) return messages.message("backgrounded");
	const methods = deniedMethods(text);
	if (methods !== undefined) return messages.message("signInRefused", methods.split(",").join(", "));
	const lower = text.toLowerCase();
	if (lower.includes("identification has changed") || inOrder(lower, "host key of ", " changed"))
		return messages.message("hostKeyChanged");
	if (
		lower.includes("host key verification failed") ||
		lower.includes("not trusted yet") ||
		inOrder(lower, "no ", " host key is known")
	)
		return messages.message("hostKeyUnknown");
	if (/Could not resolve hostname|nodename nor servname|Name or service not known/i.test(text))
		return messages.message("noSuchHost");
	if (/Connection refused/i.test(text)) return messages.message("refused");
	if (/timed out/i.test(text)) return messages.message("timedOut");
	const daemon = /no pi-env daemon for (\S+)/.exec(text);
	if (daemon !== null) return messages.message("noDaemon", daemon[1]!);
	if (/ssh-agent is not available/.test(text)) return messages.message("noAgent");
	return messages.message("connectFailed");
}

/** The methods in ssh's `Permission denied (…)`, found by index so a long message costs linear time. */
function deniedMethods(text: string): string | undefined {
	const start = text.indexOf("Permission denied (");
	if (start === -1) return undefined;
	const from = start + "Permission denied (".length;
	const end = text.indexOf(")", from);
	return end === -1 ? undefined : text.slice(from, end);
}

/** Whether `first` occurs in `text` with `then` somewhere after it. */
function inOrder(text: string, first: string, then: string): boolean {
	const at = text.indexOf(first);
	return at !== -1 && text.indexOf(then, at + first.length) !== -1;
}
