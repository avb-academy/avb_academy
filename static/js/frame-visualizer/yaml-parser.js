"use strict";

/**
 * Parse the YAML subset used by the gPTP frame visualizer.
 *
 * This is intentionally dependency-free. It supports:
 * - Nested objects
 * - Lists and lists of objects
 * - Quoted and unquoted strings
 * - Numbers and booleans
 * - null values
 * - YAML comments
 *
 * It is not intended to be a complete YAML implementation.
 */

export function parseYaml(source) {
    const lines = tokenize(source);

    if (lines.length === 0) {
        throw new Error("YAML file is empty");
    }

    const result = parseBlock(lines, 0, lines[0].indent);

    return result.value;
}


/**
 * Remove comments and empty lines, and record indentation.
 */
function tokenize(source) {
    return source
        .split(/\r?\n/)
        .map((raw, index) => {
            const text = removeComment(raw).trimEnd();

            if (!text.trim()) {
                return null;
            }

            return {
                indent: text.match(/^\s*/)[0].length,
                text: text.trim(),
                line: index + 1
            };
        })
        .filter(Boolean);
}


/**
 * Remove comments without treating # inside quoted strings as a comment.
 */
function removeComment(line) {
    let quote = null;

    for (let i = 0; i < line.length; i++) {
        const character = line[i];
        const previous = line[i - 1];

        if (
            (character === '"' || character === "'") &&
            previous !== "\\"
        ) {
            quote = quote === character ? null : (quote || character);
        }

        if (
            character === "#" &&
            quote === null &&
            (i === 0 || /\s/.test(previous))
        ) {
            return line.slice(0, i);
        }
    }

    return line;
}


/**
 * Convert a YAML scalar into a JavaScript value.
 */
function parseScalar(value) {
    const text = value.trim();

    if (
        text === "" ||
        text === "null" ||
        text === "~"
    ) {
        return null;
    }

    if (text === "true") {
        return true;
    }

    if (text === "false") {
        return false;
    }

    if (/^-?\d+(\.\d+)?$/.test(text)) {
        return Number(text);
    }

    if (text.startsWith('"') && text.endsWith('"')) {
        try {
            return JSON.parse(text);
        } catch {
            return text.slice(1, -1);
        }
    }

    if (text.startsWith("'") && text.endsWith("'")) {
        return text.slice(1, -1).replace(/''/g, "'");
    }

    return text;
}


/**
 * Split a mapping entry into its key and value.
 *
 * Example:
 *     sizeBits: 128
 *
 * Returns:
 *     ["sizeBits", "128"]
 */
function parsePair(text, lineNumber) {
    const separator = text.indexOf(":");

    if (separator === -1) {
        throw new Error(
            `Expected key/value pair on line ${lineNumber}`
        );
    }

    const key = text.slice(0, separator).trim();
    const value = text.slice(separator + 1).trim();

    if (!key) {
        throw new Error(
            `Missing key on line ${lineNumber}`
        );
    }

    return [key, value];
}


/**
 * Recursively parse an object or list at a given indentation level.
 */
function parseBlock(lines, startIndex, indentation) {
    const firstLine = lines[startIndex];

    if (!firstLine) {
        return {
            value: null,
            nextIndex: startIndex
        };
    }

    if (
        firstLine.indent === indentation &&
        firstLine.text.startsWith("- ")
    ) {
        return parseSequence(lines, startIndex, indentation);
    }

    return parseMapping(lines, startIndex, indentation);
}


/**
 * Parse a YAML mapping into a JavaScript object.
 */
function parseMapping(lines, startIndex, indentation) {
    const object = {};
    let index = startIndex;

    while (
        index < lines.length &&
        lines[index].indent === indentation &&
        !lines[index].text.startsWith("- ")
    ) {
        const line = lines[index];
        const [key, rawValue] = parsePair(line.text, line.line);

        index++;

        if (rawValue !== "") {
            object[key] = parseScalar(rawValue);
            continue;
        }

        if (
            index < lines.length &&
            lines[index].indent > indentation
        ) {
            const nested = parseBlock(
                lines,
                index,
                lines[index].indent
            );

            object[key] = nested.value;
            index = nested.nextIndex;
        } else {
            object[key] = null;
        }
    }

    return {
        value: object,
        nextIndex: index
    };
}


/**
 * Parse a YAML sequence into a JavaScript array.
 *
 * Supports simple values and object entries such as:
 *
 * fields:
 *   - id: header
 *     sizeBits: 272
 */
function parseSequence(lines, startIndex, indentation) {
    const array = [];
    let index = startIndex;

    while (
        index < lines.length &&
        lines[index].indent === indentation &&
        lines[index].text.startsWith("- ")
    ) {
        const line = lines[index];
        const itemText = line.text.slice(2).trim();

        index++;

        // Empty list item with a nested value.
        if (itemText === "") {
            if (
                index < lines.length &&
                lines[index].indent > indentation
            ) {
                const nested = parseBlock(
                    lines,
                    index,
                    lines[index].indent
                );

                array.push(nested.value);
                index = nested.nextIndex;
            } else {
                array.push(null);
            }

            continue;
        }

        // Simple scalar list item.
        if (!/^([^:]+):(?:\s|$)/.test(itemText)) {
            array.push(parseScalar(itemText));
            continue;
        }

        // Object list item, beginning with "- key: value".
        const object = {};
        const [firstKey, firstValue] = parsePair(
            itemText,
            line.line
        );

        if (firstValue !== "") {
            object[firstKey] = parseScalar(firstValue);
        } else if (
            index < lines.length &&
            lines[index].indent > indentation + 1
        ) {
            const nested = parseBlock(
                lines,
                index,
                lines[index].indent
            );

            object[firstKey] = nested.value;
            index = nested.nextIndex;
        } else {
            object[firstKey] = null;
        }

        // Read the remaining properties of this list item.
        while (
            index < lines.length &&
            lines[index].indent > indentation
        ) {
            const propertyLine = lines[index];

            if (
                propertyLine.indent !== indentation + 2 ||
                propertyLine.text.startsWith("- ")
            ) {
                break;
            }

            const [key, rawValue] = parsePair(
                propertyLine.text,
                propertyLine.line
            );

            index++;

            if (rawValue !== "") {
                object[key] = parseScalar(rawValue);
                continue;
            }

            if (
                index < lines.length &&
                lines[index].indent > propertyLine.indent
            ) {
                const nested = parseBlock(
                    lines,
                    index,
                    lines[index].indent
                );

                object[key] = nested.value;
                index = nested.nextIndex;
            } else {
                object[key] = null;
            }
        }

        array.push(object);
    }

    return {
        value: array,
        nextIndex: index
    };
}