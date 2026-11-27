"use strict";


/**
 * Determine the size of a field in bits.
 *
 * A field can define its size directly:
 *
 *     sizeBits: 128
 *
 * Or use the supported repeated-size rule:
 *
 *     size:
 *       type: repeated
 *       baseSizeBits: 16
 *       elementSizeBits: 32
 *       minCount: 2
 */
export function sizeOf(field) {
    if (field.sizeBits !== undefined) {
        const bits = Number(field.sizeBits);

        if (!Number.isInteger(bits) || bits <= 0) {
            throw new Error(
                `${field.id}: sizeBits must be a positive integer`
            );
        }

        return bits;
    }

    if (field.size?.type === "repeated") {
        const baseSize = Number(field.size.baseSizeBits);
        const elementSize = Number(field.size.elementSizeBits);
        const minimumCount = Number(field.size.minCount);

        if (
            !Number.isInteger(baseSize) ||
            !Number.isInteger(elementSize) ||
            !Number.isInteger(minimumCount) ||
            baseSize < 0 ||
            elementSize <= 0 ||
            minimumCount < 1
        ) {
            throw new Error(
                `${field.id}: invalid repeated size rule`
            );
        }

        return baseSize + elementSize * minimumCount;
    }

    throw new Error(
        `${field.id}: define sizeBits or a supported size rule`
    );
}


/**
 * Prepare the subfields of a parent field.
 *
 * Subfield offsets are calculated sequentially from zero,
 * relative to the beginning of their parent field.
 */
function prepareSubfields(field) {
    if (
        !Array.isArray(field.subfields) ||
        field.subfields.length === 0
    ) {
        return;
    }

    let offset = 0;

    field.subfields = field.subfields.map((source, index) => {
        if (!source?.id) {
            throw new Error(
                `${field.id}: subfield ${index + 1} needs an id`
            );
        }

        const bits = Number(source.sizeBits);

        if (!Number.isInteger(bits) || bits <= 0) {
            throw new Error(
                `${field.id}.${source.id}: sizeBits must be a positive integer`
            );
        }

        const subfield = {
            ...source,
            name: source.name || source.id,
            type: source.type || "field",
            offsetBits: offset,
            sizeBits: bits
        };

        offset += bits;

        return subfield;
    });

    if (offset > field.sizeBits) {
        throw new Error(
            `${field.id}: subfields total ${offset} bits, ` +
            `exceeding parent size ${field.sizeBits} bits`
        );
    }

    field.subfieldsSizeBits = offset;
}

/**
 * Prepare a list of top-level fields.
 *
 * Field offsets are calculated sequentially, starting at startOffset.
 * An optional ID prefix can be used to prevent collisions between
 * fields originating from different definitions.
 */
function prepareFieldList(
    sources,
    startOffset,
    fieldIds,
    idPrefix = ""
) {
    let offset = startOffset;

    const fields = sources.map((source, index) => {
        if (!source?.id) {
            throw new Error(
                `Field ${index + 1} needs an id`
            );
        }

        const id = `${idPrefix}${source.id}`;

        if (fieldIds.has(id)) {
            throw new Error(
                `Duplicate field id: ${id}`
            );
        }

        fieldIds.add(id);

        const field = {
            ...source,
            id,
            name: source.name || source.id,
            type: source.type || "field",
            offsetBits: offset
        };

        field.sizeBits = sizeOf(field);

        prepareSubfields(field);

        offset += field.sizeBits;

        return field;
    });

    return {
        fields,
        endOffset: offset
    };
}


export function prepareFrame(data) {
    if (
        !data?.protocol ||
        !data?.frame?.layout ||
        !Array.isArray(data.frame.fields)
    ) {
        throw new Error(
            "Missing protocol, frame.layout or frame.fields"
        );
    }

    const rowWidth = Number(data.frame.layout.rowWidthBits);

    if (!Number.isInteger(rowWidth) || rowWidth <= 0) {
        throw new Error(
            "rowWidthBits must be a positive integer"
        );
    }

    const compactHeader =
        data.frame.layout.compactHeader === true;

    const commonHeaderDefinition =
        data.commonHeaderDefinition || null;

    if (commonHeaderDefinition && compactHeader) {
        throw new Error(
            "commonHeader requires compactHeader to be disabled"
        );
    }

    const fieldIds = new Set();

    let fields = [];
    let offset = 0;
    let sections = null;

    if (commonHeaderDefinition) {
        const headerSources =
            commonHeaderDefinition.frame?.fields;

        if (
            !Array.isArray(headerSources) ||
            headerSources.length === 0
        ) {
            throw new Error(
                "Common header definition must contain frame.fields"
            );
        }

        /*
         * Preserve the original field IDs wherever possible.
         *
         * If a common-header field ID also exists in the
         * message-specific definition, prefix only that ID
         * with "commonHeader." to avoid a collision.
         */
        const bodyFieldIds = new Set(
            data.frame.fields.map(field => field?.id)
        );

        const preparedHeaderSources = headerSources.map(source => {
            if (bodyFieldIds.has(source?.id)) {
                return {
                    ...source,
                    id: `commonHeader.${source.id}`
                };
            }

            return source;
        });

        const preparedHeader = prepareFieldList(
            preparedHeaderSources,
            0,
            fieldIds
        );

        const preparedBody = prepareFieldList(
            data.frame.fields,
            preparedHeader.endOffset,
            fieldIds
        );

        fields = [
            ...preparedHeader.fields,
            ...preparedBody.fields
        ];

        offset = preparedBody.endOffset;

        sections = [
            {
                title: "Common Header",
                startBits: 0,
                endBits: preparedHeader.endOffset,
                fields: preparedHeader.fields
            },
            {
                title: "Message-specific Fields",
                startBits: preparedHeader.endOffset,
                endBits: preparedBody.endOffset,
                fields: preparedBody.fields
            }
        ];
    } else if (compactHeader) {
        /*
         * Backward compatibility with the previous format,
         * where the complete common header was represented
         * by one composite field with id "header".
         */
        const firstField = data.frame.fields[0];

        if (firstField?.id !== "header") {
            throw new Error(
                "With compactHeader enabled, the first field must have id: header"
            );
        }

        const preparedHeader = prepareFieldList(
            [firstField],
            0,
            fieldIds
        );

        const headerField = preparedHeader.fields[0];

        const preparedBody = prepareFieldList(
            data.frame.fields.slice(1),
            headerField.sizeBits,
            fieldIds
        );

        fields = [
            headerField,
            ...preparedBody.fields
        ];

        offset = preparedBody.endOffset;
    } else {
        const preparedFields = prepareFieldList(
            data.frame.fields,
            0,
            fieldIds
        );

        fields = preparedFields.fields;
        offset = preparedFields.endOffset;
    }

    // Identify repeated fields and calculate their illustrative
    // extension positions. Extensions are not part of minimum length.
    const repeatedFields = fields.filter(
        field => field.size?.type === "repeated"
    );

    const extensions = repeatedFields.map(field => ({
        field,
        start: field.offsetBits + field.sizeBits,
        size: Number(field.size.elementSizeBits)
    }));

    const visualEnd = Math.max(
        offset,
        ...extensions.map(extension =>
            extension.start + extension.size
        )
    );

    /*
     * Keep each section's extensions with the section containing
     * the repeated field. The visual end may extend beyond the
     * minimum section length to show an illustrative extra entry.
     */
    if (sections) {
        sections = sections.map(section => {
            const sectionExtensions = extensions.filter(
                extension => section.fields.includes(extension.field)
            );

            const sectionVisualEnd = Math.max(
                section.endBits,
                ...sectionExtensions.map(extension =>
                    extension.start + extension.size
                )
            );

            return {
                ...section,
                extensions: sectionExtensions,
                visualEnd: sectionVisualEnd
            };
        });
    }

    return {
        rowWidth,
        fields,
        totalBits: offset,
        compactHeader,
        header: compactHeader && !commonHeaderDefinition
            ? {
                sizeBits: fields[0].sizeBits,
                fields: [fields[0]]
            }
            : null,
        extensions,
        visualEnd,
        sections
    };
}