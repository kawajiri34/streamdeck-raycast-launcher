import streamDeck, {
	action,
	DidReceiveSettingsEvent,
	KeyDownEvent,
	PropertyInspectorDidAppearEvent,
	SingletonAction,
} from "@elgato/streamdeck";
import { execFile } from "node:child_process";

/**
 * Settings for {@link RunDeeplink}, written by the property inspector.
 */
type RunDeeplinkSettings = {
	deeplink?: string;
	launchType?: "userInitiated" | "background";
	arguments?: string;
	fallbackText?: string;
};

/**
 * Runs a Raycast command via its official deeplink when the key is pressed.
 */
@action({ UUID: "io.github.kawajiri34.raycast-launcher.run" })
export class RunDeeplink extends SingletonAction<RunDeeplinkSettings> {
	override onPropertyInspectorDidAppear(ev: PropertyInspectorDidAppearEvent<RunDeeplinkSettings>): void {
		streamDeck.logger.debug(`Property inspector appeared for ${ev.action.id}`);
	}

	override onDidReceiveSettings(ev: DidReceiveSettingsEvent<RunDeeplinkSettings>): void {
		streamDeck.logger.debug(`Settings received: ${JSON.stringify(ev.payload.settings)}`);
	}

	override async onKeyDown(ev: KeyDownEvent<RunDeeplinkSettings>): Promise<void> {
		streamDeck.logger.debug(`Settings at keyDown: ${JSON.stringify(ev.payload.settings)}`);
		try {
			const url = buildUrl(ev.payload.settings);
			streamDeck.logger.debug(`Opening deeplink: ${url}`);
			await open(url);
			await ev.action.showOk();
		} catch (error) {
			streamDeck.logger.error(`Failed to run deeplink: ${error instanceof Error ? error.message : String(error)}`);
			await ev.action.showAlert();
		}
	}
}

/**
 * Builds the deeplink URL to open from the action's settings.
 */
function buildUrl(settings: RunDeeplinkSettings): string {
	const raw = settings.deeplink?.trim();
	if (!raw) {
		throw new Error("Deeplink is not set");
	}

	const url = new URL(raw);
	if (url.protocol !== "raycast:") {
		throw new Error(`Not a raycast:// deeplink: ${raw}`);
	}

	const params = url.searchParams;
	if (settings.launchType === "background") {
		params.set("launchType", "background");
	}

	const args = settings.arguments?.trim();
	if (args) {
		const parsed: unknown = JSON.parse(args);
		if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
			throw new Error("Arguments must be a JSON object");
		}
		params.set("arguments", JSON.stringify(parsed));
	}

	const fallbackText = settings.fallbackText?.trim();
	if (fallbackText) {
		params.set("fallbackText", fallbackText);
	}

	// Serialize the query with percent-encoding: URLSearchParams would encode
	// spaces as "+", which Raycast may read as literal plus signs.
	const query = [...params].map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join("&");
	url.search = query;

	return url.href;
}

/**
 * Opens the URL with macOS `open -g`, passing it as an argument without a
 * shell. `-g` keeps Raycast from taking focus, which Window Management
 * commands need to act on the frontmost window.
 */
function open(url: string): Promise<void> {
	return new Promise((resolve, reject) => {
		execFile("open", ["-g", url], (error, _stdout, stderr) => {
			if (error) {
				// `open` exits non-zero when nothing handles raycast://, i.e.
				// Raycast is not installed.
				reject(new Error(stderr.trim() || error.message));
			} else {
				resolve();
			}
		});
	});
}
