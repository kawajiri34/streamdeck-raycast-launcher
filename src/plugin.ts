import streamDeck from "@elgato/streamdeck";

import { RunDeeplink } from "./actions/run-deeplink";

streamDeck.logger.setLevel("debug");

streamDeck.actions.registerAction(new RunDeeplink());

streamDeck.connect();
