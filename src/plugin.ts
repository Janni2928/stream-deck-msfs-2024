import streamDeck from "@elgato/streamdeck";
import { CommandAction, DialValueAction, FlapsAction, GearAction, InfoAction, RadioAction, ToggleAction, TrimAction, ValueAction } from "./actions";
import { sim } from "./sim";

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new ToggleAction());
streamDeck.actions.registerAction(new ValueAction());
streamDeck.actions.registerAction(new DialValueAction());
streamDeck.actions.registerAction(new GearAction());
streamDeck.actions.registerAction(new FlapsAction());
streamDeck.actions.registerAction(new CommandAction());
streamDeck.actions.registerAction(new InfoAction());
streamDeck.actions.registerAction(new TrimAction());
streamDeck.actions.registerAction(new RadioAction());

await streamDeck.connect();
streamDeck.logger.info("Stream Deck MSFS 2024 gestartet – warte auf den Flight Simulator ...");
sim.start();
