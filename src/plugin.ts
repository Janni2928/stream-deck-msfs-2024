import streamDeck from "@elgato/streamdeck";
import { DialValueAction, FlapsAction, GearAction, ToggleAction, ValueAction } from "./actions";
import { sim } from "./sim";

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new ToggleAction());
streamDeck.actions.registerAction(new ValueAction());
streamDeck.actions.registerAction(new DialValueAction());
streamDeck.actions.registerAction(new GearAction());
streamDeck.actions.registerAction(new FlapsAction());

await streamDeck.connect();
streamDeck.logger.info("Stream Deck MSFS 2024 gestartet – warte auf den Flight Simulator ...");
sim.start();
