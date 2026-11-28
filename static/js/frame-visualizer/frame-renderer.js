"use strict";

/**
 * Render a prepared protocol frame into the page.
 */
export function renderFrame(data, preparedFrame, root) {
    const display = data.presentation?.display || {};
    const colors = data.presentation?.colors || {};

    const showOffsets = display.showOffsets !== false;
    const showNames = display.showFieldNames !== false;
    const showSizes = display.showFieldSizes !== false;
    const showValues = display.showValues !== false;
    const showReferences = display.showReferences !== false;

    const clickable = data.clickable === true;

    const language =
        document.documentElement.lang === "de" ? "de" : "en";

    const highlightFields = new Set(
        Array.isArray(data.highlightFields)
            ? data.highlightFields
            : []
    );

    applyColors(colors, root);

    renderFrameRows(preparedFrame, {
        root,
        showOffsets,
        showNames,
        showSizes,
        showValues,
        showReferences,
        clickable,
        language,
        highlightFields
    });

    renderProtocolReference(data, root);
    renderSummary(preparedFrame, root);
}



/**
 * Apply presentation colors as CSS custom properties.
 */
function applyColors(colors, root) {
    if (colors.field) {
        root.style.setProperty("--field", colors.field);
    } else {
        root.style.removeProperty("--field");
    }

    if (colors.subfield) {
        root.style.setProperty("--subfield", colors.subfield);
    } else {
        root.style.removeProperty("--subfield");
    }

    if (colors.reserved) {
        root.style.setProperty("--reserved", colors.reserved);
    } else {
        root.style.removeProperty("--reserved");
    }
}

/**
 * Render the protocol-level global reference.
 *
 * The reference entry is resolved by Hugo and supplied
 * as part of the visualizer data.
 */
function renderProtocolReference(data, root) {
    const container = getElement("protocolReference", root);

    container.replaceChildren();

    const reference = data.globalReference;
    const clause = data.protocol?.clause;

    if (!reference?.title || !reference?.link) {
        return;
    }

    const link = document.createElement("a");

    let label = reference.title;

    if (reference.year) {
        label += `-${reference.year}`;
    }

    if (clause) {
        label += `, Clause ${clause}`;
    }

    link.href = reference.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;

    container.append(link);
}

/**
 * Render the frame dimensions shown above the visualization.
 */
function renderSummary(frame, root) {
    const octets = Math.ceil(frame.totalBits / 8);
    const bodyStart = frame.compactHeader
        ? frame.header.sizeBits
        : 0;

    const bodyRows = Math.ceil(
        (frame.totalBits - bodyStart) / frame.rowWidth
    );

    const summary = getElement("summary", root);

    summary.replaceChildren();

    const entries = [
        ["Minimum length", `${octets} octets`],
        ["Size", `${frame.totalBits} bits`],
        ["Row width", `${frame.rowWidth/8} byte`]
    ];

    entries.forEach(([label, value]) => {
        const item = document.createElement("span");
        const strong = document.createElement("strong");

        item.append(
            document.createTextNode(`${label} `)
        );

        strong.textContent = value;

        item.append(strong);
        summary.append(item);
    });
}

/**
 * Render the common header as a compact frame section.
 *
 * Each field in the common header is rendered individually.
 * The byte ruler remains condensed to show the first two bytes,
 * an ellipsis and the final byte.
 */
function renderCompactHeader(header, options) {
    const row = document.createElement("section");

    row.className = "frame-row compact-header-row";
    row.setAttribute(
        "aria-label",
        `${header.name}, bits 0–${header.sizeBits - 1}`
    );

    if (options.showOffsets) {
        row.append(
            renderCompactOffsetRuler(header.sizeBits)
        );
    }

    const track = document.createElement("div");

    track.className = "field-track";
    track.style.gridTemplateColumns =
        `repeat(${header.sizeBits}, minmax(0, 1fr))`;

    header.fields.forEach(field => {
        const fieldStart = field.offsetBits;
        const fieldEnd = fieldStart + field.sizeBits;

        const cell = renderFieldSegment(
            field,
            {
                fieldStart,
                fieldEnd,
                segmentStart: fieldStart,
                segmentEnd: fieldEnd,
                rowStart: 0,
                showNames: options.showNames,
                showSizes: options.showSizes,
                showValues: options.showValues,
                showReferences: options.showReferences,
                clickable: options.clickable,
                compactHeader: header.legacy,
                language: options.language,
                highlightFields: options.highlightFields
            }
        );

        track.append(cell);
    });

    row.append(track);

    return row;
}


/**
 * Render a condensed byte-offset ruler for the Common Header.
 *
 * Shows byte 0, byte 1, an ellipsis and the final byte.
 * The underlying grid retains the actual bit positions.
 */
function renderCompactOffsetRuler(sizeBits) {
    const ruler = document.createElement("div");

    ruler.className = "offsets compact-offsets";
    ruler.style.gridTemplateColumns =
        `repeat(${sizeBits}, minmax(0, 1fr))`;

    const byteCount = Math.ceil(sizeBits / 8);

    function addLabel(label, byteStart, byteSpan) {
        const element = document.createElement("span");

        element.style.gridColumn =
            `${byteStart * 8 + 1} / span ${byteSpan * 8}`;

        element.textContent = label;

        ruler.append(element);
    }

    if (byteCount <= 3) {
        for (let byte = 0; byte < byteCount; byte++) {
            const remainingBits = sizeBits - byte * 8;
            const spanBits = Math.min(8, remainingBits);

            const element = document.createElement("span");

            element.style.gridColumn =
                `${byte * 8 + 1} / span ${spanBits}`;

            element.textContent = String(byte);

            ruler.append(element);
        }
    } else {
        addLabel("0", 0, 1);
        addLabel("1", 1, 1);
        addLabel("…", 2, byteCount - 3);
        addLabel(
            String(byteCount - 1),
            byteCount - 1,
            1
        );
    }

    ruler.setAttribute(
        "aria-label",
        `Byte offsets from 0 to ${byteCount - 1}`
    );

    return ruler;
}


/**
 * Render all rows of the frame.
 */
function renderFrameRows(frame, options) {
    const container = getElement("frame", options.root);

    container.replaceChildren();

    /*
     * Concatenated frames use separate visual sections.
     * All other frames continue through the original rendering path.
     */
    if (frame.sections) {
        renderFrameSections(frame, options, container);
        return;
    }

    const bodyStart = frame.compactHeader
        ? frame.header.sizeBits
        : 0;

    const headerFieldCount = frame.compactHeader
        ? frame.header.fields.length
        : 0;

    const bodyFields = frame.compactHeader
        ? frame.fields.slice(headerFieldCount)
        : frame.fields;

    if (frame.compactHeader) {
        container.append(
            renderCompactHeader(frame.header, options)
        );
    }

    for (
        let rowStart = bodyStart;
        rowStart < frame.visualEnd;
        rowStart += frame.rowWidth
    ) {
        const rowEnd = Math.min(
            rowStart + frame.rowWidth,
            frame.visualEnd
        );

        const rowWidth = rowEnd - rowStart;

        const row = document.createElement("section");

        row.className = "frame-row";
        row.setAttribute(
            "aria-label",
            `Bits ${rowStart}–${rowEnd - 1}`
        );

        if (options.showOffsets) {
            row.append(
                renderOffsetRuler(rowStart, rowEnd, frame.rowWidth)
            );
        }

        const track = document.createElement("div");

        track.className = "field-track";
        track.style.gridTemplateColumns =
            `repeat(${frame.rowWidth}, minmax(0, 1fr))`;

        bodyFields.forEach(field => {
            const fieldStart = field.offsetBits;
            const fieldEnd = fieldStart + field.sizeBits;

            const segmentStart = Math.max(
                fieldStart,
                rowStart
            );

            const segmentEnd = Math.min(
                fieldEnd,
                rowEnd
            );

            if (segmentEnd <= segmentStart) {
                return;
            }

            const cell = renderFieldSegment(
                field,
                {
                    fieldStart,
                    fieldEnd,
                    segmentStart,
                    segmentEnd,
                    rowStart,
                    showNames: options.showNames,
                    showSizes: options.showSizes,
                    showValues: options.showValues,
                    showReferences: options.showReferences,
                    clickable: options.clickable,
                    language: options.language,
                    highlightFields: options.highlightFields
                }
            );

            track.append(cell);
        });

        frame.extensions.forEach(extension => {
            const extensionStart = Math.max(
                extension.start,
                rowStart
            );

            const extensionEnd = Math.min(
                extension.start + extension.size,
                rowEnd
            );

            if (extensionEnd > extensionStart) {
                track.append(
                    renderExtension(
                        extension,
                        extensionStart,
                        extensionEnd,
                        rowStart,
                        options
                    )
                );
            }
        });

        if (rowEnd < rowStart + frame.rowWidth) {
            track.append(
                createFiller(rowStart, rowEnd, rowStart + frame.rowWidth)
            );
        }

        row.append(track);
        container.append(row);
    }
}


/**
 * Render concatenated frames as separate, enclosed sections.
 *
 * Each section has its own heading, offset ruler and field rows.
 * The bit offsets remain absolute across both sections.
 */
function renderFrameSections(frame, options, container) {
    frame.sections.forEach(section => {
        // Do not render an empty message-specific section.
        if (section.fields.length === 0) {
            return;
        }

        const sectionElement = document.createElement("section");

        sectionElement.className = "frame-section";
        sectionElement.setAttribute(
            "aria-label",
            section.title
        );

        const heading = document.createElement("h3");

        heading.className = "frame-section-title";
        heading.textContent = section.title;

        sectionElement.append(heading);

        // Rows sit on the global grid: a section that starts in the middle
        // of a row (e.g. at byte 34 of an 8-byte-wide frame) begins in the
        // matching column instead of column 0.
        const firstRowStart =
            Math.floor(section.startBits / frame.rowWidth) * frame.rowWidth;

        for (
            let rowStart = firstRowStart;
            rowStart < section.visualEnd;
            rowStart += frame.rowWidth
        ) {
            const rowGridEnd = rowStart + frame.rowWidth;

            const rowEnd = Math.min(
                rowGridEnd,
                section.visualEnd
            );

            const visibleStart = Math.max(
                rowStart,
                section.startBits
            );

            const row = document.createElement("section");

            row.className = "frame-row";
            row.setAttribute(
                "aria-label",
                `Bits ${visibleStart}–${rowEnd - 1}`
            );

            if (options.showOffsets) {
                row.append(
                    renderOffsetRuler(
                        rowStart,
                        rowEnd,
                        frame.rowWidth,
                        visibleStart
                    )
                );
            }

            const track = document.createElement("div");

            track.className = "field-track";
            track.style.gridTemplateColumns =
                `repeat(${frame.rowWidth}, minmax(0, 1fr))`;

            if (visibleStart > rowStart) {
                track.append(
                    createFiller(rowStart, rowStart, visibleStart)
                );
            }

            section.fields.forEach(field => {
                const fieldStart = field.offsetBits;
                const fieldEnd = fieldStart + field.sizeBits;

                const segmentStart = Math.max(
                    fieldStart,
                    rowStart
                );

                const segmentEnd = Math.min(
                    fieldEnd,
                    rowEnd
                );

                if (segmentEnd <= segmentStart) {
                    return;
                }

                const cell = renderFieldSegment(
                    field,
                    {
                        fieldStart,
                        fieldEnd,
                        segmentStart,
                        segmentEnd,
                        rowStart,
                        showNames: options.showNames,
                        showSizes: options.showSizes,
                        showValues: options.showValues,
                        showReferences: options.showReferences,
                        clickable: options.clickable,
                        language: options.language,
                        highlightFields: options.highlightFields
                    }
                );

                track.append(cell);
            });

            section.extensions.forEach(extension => {
                const extensionStart = Math.max(
                    extension.start,
                    rowStart
                );

                const extensionEnd = Math.min(
                    extension.start + extension.size,
                    rowEnd
                );

                if (extensionEnd > extensionStart) {
                    track.append(
                        renderExtension(
                            extension,
                            extensionStart,
                            extensionEnd,
                            rowStart,
                            options
                        )
                    );
                }
            });

            if (rowEnd < rowGridEnd) {
                track.append(
                    createFiller(rowStart, rowEnd, rowGridEnd)
                );
            }

            row.append(track);
            sectionElement.append(row);
        }

        container.append(sectionElement);
    });
}


/**
 * Render the byte-offset ruler above a frame row.
 */
function renderOffsetRuler(
    rowStart,
    rowEnd,
    rowWidth,
    visibleStart = rowStart
) {
    const ruler = document.createElement("div");

    ruler.className = "offsets";
    ruler.style.gridTemplateColumns =
        `repeat(${rowWidth}, minmax(0, 1fr))`;

    // rowStart is the origin of the grid row (so columns always line
    // up with the global byte grid); [visibleStart, rowEnd) is the part
    // of that row that actually belongs to the rendered section.
    const firstOctet = Math.floor(rowStart / 8);
    const lastOctet = Math.ceil((rowStart + rowWidth) / 8);

    for (
        let octet = firstOctet;
        octet < lastOctet;
        octet++
    ) {
        const label = document.createElement("span");

        const outsideVisibleRange =
            (octet + 1) * 8 <= visibleStart ||
            octet * 8 >= rowEnd;

        if (outsideVisibleRange) {
            // Keep the cell (and its separator line) but show no number.
            label.className = "offset-empty";
            label.style.gridColumn =
                `${octet * 8 - rowStart + 1} / span 8`;
            ruler.append(label);
            continue;
        }

        const octetStart = Math.max(
            octet * 8,
            visibleStart
        );

        const octetEnd = Math.min(
            (octet + 1) * 8,
            rowEnd
        );

        label.style.gridColumn =
            `${octetStart - rowStart + 1} / span ${octetEnd - octetStart}`;

        label.textContent = String(octet);

        ruler.append(label);
    }

    return ruler;
}


/**
 * Render an empty cell for the part of a grid row that is not used by
 * the current section, so the neighbouring field keeps its separator.
 */
function createFiller(rowStart, fromBit, toBit) {
    const filler = document.createElement("div");

    filler.className = "field-filler";
    filler.setAttribute("aria-hidden", "true");
    filler.style.gridColumn =
        `${fromBit - rowStart + 1} / span ${toBit - fromBit}`;

    return filler;
}


/**
 * Render one visible segment of a field.
 *
 * A field can be split across multiple rows. Its global offset and
 * total size remain unchanged; only the visible segment is rendered.
 */
function renderFieldSegment(field, options) {
    const {
        fieldStart,
        fieldEnd,
        segmentStart,
        segmentEnd,
        rowStart,
        showNames,
        showSizes,
        showValues,
        showReferences,
        clickable,
        language,
        compactHeader,
        highlightFields
    } = options;

    const cell = document.createElement("div");

    cell.className = `field field-${field.type}`;

    // Highlight selected fields.
    if (highlightFields?.has(field.id)) {
        cell.classList.add("field-highlighted");
    }

    // Mark segments that continue beyond this displayed row.
    const continuesBeyondRow = segmentEnd < fieldEnd;

    if (continuesBeyondRow) {
        cell.classList.add("continues");
    }

    if (field.sizeBits <= 4) {
        cell.classList.add("nibble");
    }

    // Preserve the left boundary when this is a continuation
    // of a field that started in an earlier row.
    if (segmentStart !== fieldStart) {
        cell.classList.add("continuation-start");
    }

    if (
        Array.isArray(field.subfields) &&
        field.subfields.length > 0
    ) {
        cell.classList.add("has-subfields");
    }

    const visibleBits = segmentEnd - segmentStart;

    cell.style.gridColumn =
        `${segmentStart - rowStart + 1} / span ${visibleBits}`;

    cell.dataset.fieldId = field.id;

    const description = field.description
        ? getLocalizedText(field.description, language)
        : "";

    const accessibleDescription = [
        field.name,
        `${field.sizeBits} bits`,
        `offset ${field.offsetBits}`,
        field.value || "",
        field.reference
            ? `Clause ${field.reference.clause}`
            : "",
        description
    ].filter(Boolean).join("; ");

    cell.setAttribute(
        "aria-label",
        accessibleDescription
    );

    if (description) {
        cell.title = description;
    }

    // Field name.
    if (showNames) {
        const name = document.createElement(
            clickable && field.id ? "a" : "span"
        );

        name.className = clickable && field.id
            ? "field-name field-name-link"
            : "field-name";

        name.textContent = field.name;

        if (clickable && field.id) {
            const anchor = compactHeader
                ? field.name.toLowerCase().replace(/\s+/g, "-")
                : field.id.toLowerCase();

            name.href =
                `${window.location.pathname}#${encodeURIComponent(anchor)}`;
        }

        cell.append(name);
    }

    // Field size.
    if (showSizes) {
        const meta = document.createElement("span");

        meta.className = "field-meta";

        if (field.size?.type === "repeated") {
            meta.textContent =
                `Minimum: ${field.sizeBits} bits ` +
                `(${field.sizeBits / 8} octets)`;
        } else {
            meta.textContent =
                `${field.sizeBits} bit${field.sizeBits === 1 ? "" : "s"}`;
        }

        cell.append(meta);
    }

    // Field value.
    if (
        showValues &&
        field.value !== undefined &&
        field.value !== null &&
        field.value !== ""
    ) {
        const value = document.createElement("span");

        value.className = "field-value";
        value.textContent = field.value;

        cell.append(value);
    }

    // Reference appears before the nested subfields.
    if (
        showReferences &&
        field.reference?.clause
    ) {
        cell.append(
            renderReference(field.reference)
        );
    }

    // Nested subfields.
    if (
        Array.isArray(field.subfields) &&
        field.subfields.length > 0
    ) {
        const nested = renderSubfieldSegment(
            field,
            segmentStart,
            segmentEnd,
            showNames,
            showSizes,
            showValues
        );

        if (nested.childElementCount > 0) {
            cell.append(nested);
        }
    }

    return cell;
}

/**
 * Render a field's reference information.
 */
function renderReference(reference) {
    const element = document.createElement("span");

    element.className = "field-ref";
    element.textContent = `§${reference.clause}`;

    element.dataset.reference = reference.ref || "";
    element.dataset.clause = reference.clause;

    return element;
}


/**
 * Render the visible part of a field's nested subfield track.
 *
 * The subfield grid uses the same bit-based column layout as its
 * parent field segment.
 */
function renderSubfieldSegment(
    field,
    segmentStart,
    segmentEnd,
    showNames,
    showSizes,
    showValues
) {
    const track = document.createElement("div");

    track.className = "subfield-track";

    const segmentWidth = segmentEnd - segmentStart;

    track.style.gridTemplateColumns =
        `repeat(${segmentWidth}, minmax(0, 1fr))`;

    field.subfields.forEach(subfield => {
        const subfieldStart =
            field.offsetBits + subfield.offsetBits;

        const subfieldEnd =
            subfieldStart + subfield.sizeBits;

        const visibleStart = Math.max(
            subfieldStart,
            segmentStart
        );

        const visibleEnd = Math.min(
            subfieldEnd,
            segmentEnd
        );

        if (visibleEnd <= visibleStart) {
            return;
        }

        const part = document.createElement("span");

        part.className = "subfield-part";

        // A start boundary is drawn only where the subfield
        // actually starts, not where a display row begins.
        if (visibleStart === subfieldStart) {
            part.classList.add("subfield-part-start");
        } else {
            part.classList.add("subfield-part-continuation");
        }

        // An end boundary is drawn only where the subfield
        // actually ends. This also creates separators between
        // consecutive subfields.
        if (visibleEnd === subfieldEnd) {
            part.classList.add("subfield-part-end");
        }

        const visibleWidth = visibleEnd - visibleStart;

        part.style.gridColumn =
            `${visibleStart - segmentStart + 1} / span ${visibleWidth}`;

        part.title = [
            `${subfield.name}: ${subfield.sizeBits} bits`,
            `offset ${subfieldStart}`,
            subfield.value !== undefined && subfield.value !== null
                ? `value ${subfield.value}`
                : ""
        ].filter(Boolean).join("; ");

        // Only display the subfield label and metadata at its
        // actual beginning. A continuation segment remains
        // visually connected without repeating the label.
        if (visibleStart === subfieldStart) {
            if (showNames) {
                const name = document.createElement("span");

                name.className = "subfield-part-name";
                name.textContent = subfield.name;

                part.append(name);
            }

            if (showSizes) {
                const meta = document.createElement("span");

                meta.className = "subfield-part-meta";
                meta.textContent = `${subfield.sizeBits}b`;

                part.append(meta);
            }

            if (
                showValues &&
                subfield.value !== undefined &&
                subfield.value !== null &&
                subfield.value !== ""
            ) {
                const value = document.createElement("span");

                value.className = "subfield-part-value";
                value.textContent = subfield.value;

                part.append(value);
            }
        }

        track.append(part);
    });

    return track;
}


/**
 * Render the illustrative extension of a repeated field.
 *
 * This extension is shown visually but is not included in the
 * minimum frame length.
 */
function renderExtension(
    extension,
    segmentStart,
    segmentEnd,
    rowStart,
    options
) {
    const element = document.createElement("div");

    element.className = "field field-extension";

    const visibleWidth = segmentEnd - segmentStart;

    element.style.gridColumn =
        `${segmentStart - rowStart + 1} / span ${visibleWidth}`;

    element.setAttribute(
        "aria-label",
        "Illustrative additional repeated extension; " +
        "excluded from minimum frame length"
    );

    if (options.showNames) {
        const name = document.createElement("span");

        name.className = "field-name";
        name.textContent = "Additional entry";

        element.append(name);
    }

    if (options.showSizes) {
        const meta = document.createElement("span");

        meta.className = "field-meta";
        meta.textContent =
            `+${extension.size} bits / +${extension.size / 8} octets`;

        element.append(meta);
    }

    const note = document.createElement("span");

    note.className = "field-value";
    note.textContent = "per further entry";

    element.append(note);

    return element;
}


/**
 * Return a localized description.
 *
 * If the requested language is not available, fall back to English,
 * then German.
 */
function getLocalizedText(description, language = "en") {
    if (typeof description === "string") {
        return description;
    }

    if (!description || typeof description !== "object") {
        return "";
    }

    return (
        description[language] ||
        description.en ||
        description.de ||
        ""
    );
}


/**
 * Get an element by ID.
 *
 * Keeping this in one place makes the renderer easier to maintain.
 */
function getElement(id, root) {
    const element = root.querySelector(`#${id}`);

    if (!element) {
        throw new Error(
            `Required HTML element not found: #${id}`
        );
    }

    return element;
}