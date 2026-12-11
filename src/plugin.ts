import streamDeck from "@elgato/streamdeck";

import { allActions } from "./actions/run-deeplink";

streamDeck.logger.setLevel("debug");

for (const action of allActions) {
	streamDeck.actions.registerAction(action);
}

streamDeck.connect();
