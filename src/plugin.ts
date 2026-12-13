import streamDeck from "@elgato/streamdeck";

import { allActions } from "./actions/run-deeplink";

for (const action of allActions) {
	streamDeck.actions.registerAction(action);
}

streamDeck.connect();
