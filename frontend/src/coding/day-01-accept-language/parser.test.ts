import { describe, it, expect } from "vitest";
import { parseAcceptLanguage } from "./parser";


describe("parseAcceptLanguage", () => {
    const supportedLanguages = [
        "en-US",
        "en-GB",
        "fr-FR",
        "de-DE",
        "es-ES"
    ];

    // Basic matching
    describe("Basic language matching", () => {

        it("should return exact supported language matches", () => {
            expect(
                parseAcceptLanguage(
                    "en-US,fr-FR",
                    supportedLanguages
                )
            ).toEqual(["en-US", "fr-FR"]);
        });

        it("should match language prefix and return all supported variants", () => {
            expect(
                parseAcceptLanguage("en", supportedLanguages)
            ).toEqual(["en-US", "en-GB"]);
        });

        it("should match multiple language prefixes", () => {
            expect(
                parseAcceptLanguage("en,fr", supportedLanguages)
            ).toEqual(["en-US", "en-GB", "fr-FR"]);
        });

        it("should not return unsupported languages", () => {
            expect(
                parseAcceptLanguage("it-IT", supportedLanguages)
            ).toEqual([]);
        });

        it("should not match partial language names", () => {
            expect(
                parseAcceptLanguage("eng", supportedLanguages)
            ).toEqual([]);
        });

        it("should not match unsupported regional variants", () => {
            expect(
                parseAcceptLanguage(
                    "en-AU",
                    ["en-US", "en-GB"]
                )
            ).toEqual([]);
        });
    });

    // Empty and invalid inputs
    describe("Empty and invalid inputs", () => {

        it("should return empty array for empty header", () => {
            expect(
                parseAcceptLanguage("", supportedLanguages)
            ).toEqual([]);
        });

        it("should return empty array when supported languages are empty", () => {
            expect(
                parseAcceptLanguage("en-US,fr-FR", [])
            ).toEqual([]);
        });

        it("should ignore empty language entries", () => {
            expect(
                parseAcceptLanguage(
                    "en-US,,fr-FR,",
                    supportedLanguages
                )
            ).toEqual(["en-US", "fr-FR"]);
        });

        it("should return empty array when all languages are unsupported", () => {
            expect(
                parseAcceptLanguage(
                    "it-IT,pt-BR",
                    supportedLanguages
                )
            ).toEqual([]);
        });
    });

    // Duplicate and whitespace handling
    describe("Duplicate and whitespace handling", () => {

        it("should remove duplicate languages", () => {
            expect(
                parseAcceptLanguage(
                    "en-US,en-US,fr-FR",
                    supportedLanguages
                )
            ).toEqual(["en-US", "fr-FR"]);
        });

        it("should remove whitespace around languages", () => {
            expect(
                parseAcceptLanguage(
                    " en-US , fr-FR ",
                    supportedLanguages
                )
            ).toEqual(["en-US", "fr-FR"]);
        });

        it("should preserve original header order when priorities are equal", () => {
            expect(
                parseAcceptLanguage(
                    "fr-FR,de-DE,en-US",
                    supportedLanguages
                )
            ).toEqual(["fr-FR", "de-DE", "en-US"]);
        });

    });

    // Quality value handling
    describe("Quality value handling", () => {

        it("should sort languages by descending quality value", () => {
            expect(
                parseAcceptLanguage(
                    "en-US;q=0.5, fr-FR;q=0.9, de-DE;q=0.8",
                    supportedLanguages
                )
            ).toEqual(["fr-FR", "de-DE", "en-US"]);
        });

        it("should assign default quality 1.0 when q is missing", () => {
            expect(
                parseAcceptLanguage(
                    "fr-FR;q=0.8, en-US, de-DE;q=0.8",
                    supportedLanguages
                )
            ).toEqual(["en-US", "fr-FR", "de-DE"]);
        });

        it("should preserve header order when quality values are equal", () => {
            expect(
                parseAcceptLanguage(
                    "fr-FR;q=0.8, en-US;q=0.8, de-DE;q=0.8",
                    supportedLanguages
                )
            ).toEqual(["fr-FR", "en-US", "de-DE"]);
        });

        it("should ignore languages with q=0", () => {
            expect(
                parseAcceptLanguage(
                    "en-US;q=0, fr-FR;q=0.8",
                    supportedLanguages
                )
            ).toEqual(["fr-FR"]);
        });

        it("should ignore languages with invalid quality values", () => {
            expect(
                parseAcceptLanguage(
                    "en-US;q=abc, fr-FR;q=0.8",
                    supportedLanguages
                )
            ).toEqual(["fr-FR"]);
        });

        it("should handle mixed default and explicit quality values", () => {
            expect(
                parseAcceptLanguage(
                    "en-US, fr-FR;q=0.5, de-DE;q=0.9",
                    supportedLanguages
                )
            ).toEqual(["en-US", "de-DE", "fr-FR"]);
        });

        it("should ignore unsupported languages while sorting by quality", () => {
            expect(
                parseAcceptLanguage(
                    "it-IT;q=1, fr-FR;q=0.8, en-US;q=0.5",
                    supportedLanguages
                )
            ).toEqual(["fr-FR", "en-US"]);
        });

    });

    // Wildcard handling
    describe("Wildcard handling", () => {

        it("should add all remaining supported languages for wildcard", () => {
            expect(
                parseAcceptLanguage(
                    "fr-FR, *",
                    ["en-US", "de-DE", "fr-FR"]
                )
            ).toEqual(["fr-FR", "en-US", "de-DE"]);
        });

        it("should support wildcard with quality value", () => {
            expect(
                parseAcceptLanguage(
                    "fr-FR;q=0.9, *;q=0.5, en-US;q=0.8",
                    ["en-US", "de-DE", "fr-FR"]
                )
            ).toEqual(["fr-FR", "en-US", "de-DE"]);
        });

        it("should not add duplicate languages when wildcard is present", () => {
            expect(
                parseAcceptLanguage(
                    "en-US, *, fr-FR",
                    ["en-US", "fr-FR", "de-DE"]
                )
            ).toEqual(["en-US", "fr-FR", "de-DE"]);
        });

        it("should return all supported languages when wildcard is the only entry", () => {
            expect(
                parseAcceptLanguage(
                    "*",
                    ["en-US", "fr-FR", "de-DE"]
                )
            ).toEqual(["en-US", "fr-FR", "de-DE"]);
        });

        it("should not add wildcard when its quality value is zero", () => {
            expect(
                parseAcceptLanguage(
                    "fr-FR, *;q=0",
                    ["en-US", "fr-FR", "de-DE"]
                )
            ).toEqual(["fr-FR"]);
        });

        it("should ignore wildcard with invalid quality value", () => {
            expect(
                parseAcceptLanguage(
                    "fr-FR, *;q=abc",
                    ["en-US", "fr-FR", "de-DE"]
                )
            ).toEqual(["fr-FR"]);
        });

    });

    // Combined scenarios
    describe("Combined scenarios", () => {

        it("should handle exact matches, prefixes and quality values together", () => {
            expect(
                parseAcceptLanguage(
                    "en;q=0.8, fr-FR;q=0.9, de;q=0.7",
                    supportedLanguages
                )
            ).toEqual([
                "fr-FR",
                "en-US",
                "en-GB",
                "de-DE"
            ]);
        });

        it("should handle wildcard, prefixes, duplicates and quality values together", () => {
            expect(
                parseAcceptLanguage(
                    "en;q=0.9, fr-FR;q=0.8, en-US;q=0.7, *;q=0.5",
                    ["en-US", "en-GB", "fr-FR", "de-DE"]
                )
            ).toEqual([
                "en-US",
                "en-GB",
                "fr-FR",
                "de-DE"
            ]);
        });

        it("should return empty array when all entries have invalid or zero quality", () => {
            expect(
                parseAcceptLanguage(
                    "en-US;q=0, fr-FR;q=abc, de-DE;q=0",
                    supportedLanguages
                )
            ).toEqual([]);
        });

    });
});
