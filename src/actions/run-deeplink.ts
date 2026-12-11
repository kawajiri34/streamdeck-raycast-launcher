import streamDeck, {
	action,
	DidReceiveSettingsEvent,
	KeyDownEvent,
	PropertyInspectorDidAppearEvent,
	SingletonAction,
	WillAppearEvent,
} from "@elgato/streamdeck";
import { execFile } from "node:child_process";

/**
 * Settings for the deeplink actions, written by the property inspector.
 */
type RunDeeplinkSettings = {
	deeplink?: string;
	launchType?: "userInitiated" | "background";
	arguments?: string;
	fallbackText?: string;
};

type Preset = Required<Pick<RunDeeplinkSettings, "deeplink" | "launchType">>;

/**
 * Shared behavior: runs the configured Raycast deeplink on key press. Preset
 * subclasses fill their deeplink into the settings when the action is first
 * placed, so the user can still inspect and change it afterwards.
 */
abstract class DeeplinkActionBase extends SingletonAction<RunDeeplinkSettings> {
	constructor(protected readonly preset?: Preset) {
		super();
	}

	override async onWillAppear(ev: WillAppearEvent<RunDeeplinkSettings>): Promise<void> {
		if (this.preset && !ev.payload.settings.deeplink) {
			await ev.action.setSettings({ ...ev.payload.settings, ...this.preset });
		}
	}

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

const windowManagement = (command: string): Preset => ({
	deeplink: `raycast://extensions/raycast/window-management/${command}`,
	launchType: "background",
});

@action({ UUID: "io.github.kawajiri34.raycast-launcher.run" })
export class RunDeeplink extends DeeplinkActionBase {}

/**
 * Creates a preset action instance registered under the given manifest UUID.
 */
function presetAction(uuid: string, preset: Preset): DeeplinkActionBase {
	@action({ UUID: uuid })
	class PresetAction extends DeeplinkActionBase {
		constructor() {
			super(preset);
		}
	}
	return new PresetAction();
}

/**
 * Raycast Window Management commands exposed as preset actions. The command
 * name doubles as the deeplink slug and the manifest UUID suffix. Deeplink
 * slugs are the kebab-cased command names; Raycast silently ignores unknown
 * slugs, so new entries need a spot check on a real device.
 */
const WINDOW_MANAGEMENT_COMMANDS = [
	"left-half",
	"right-half",
	"top-half",
	"bottom-half",
	"first-third",
	"center-third",
	"last-third",
	"first-two-thirds",
	"last-two-thirds",
	"top-left-quarter",
	"top-right-quarter",
	"bottom-left-quarter",
	"bottom-right-quarter",
	"maximize",
	"almost-maximize",
	"maximize-height",
	"maximize-width",
	"reasonable-size",
	"center",
	"move-up",
	"move-down",
	"move-left",
	"move-right",
	"previous-display",
	"next-display",
	"toggle-fullscreen",
	"restore",
] as const;

export const allActions: DeeplinkActionBase[] = [
	new RunDeeplink(),
	...WINDOW_MANAGEMENT_COMMANDS.map((command) =>
		presetAction(`io.github.kawajiri34.raycast-launcher.${command}`, windowManagement(command)),
	),
	presetAction("io.github.kawajiri34.raycast-launcher.clipboard-history", {
		deeplink: "raycast://extensions/raycast/clipboard-history/clipboard-history",
		launchType: "userInitiated",
	}),
	presetAction("io.github.kawajiri34.raycast-launcher.confetti", {
		deeplink: "raycast://confetti",
		launchType: "userInitiated",
	}),
];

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
