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
 * Validate and prepare the complete frame definition.
 *
 * The returned object contains all calculated offsets and sizes.
 */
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

    let offset = 0;
    const fieldIds = new Set();

    const fields = data.frame.fields.map((source, index) => {
        if (!source?.id) {
            throw new Error(
                `Field ${index + 1} needs an id`
            );
        }

        if (fieldIds.has(source.id)) {
            throw new Error(
                `Duplicate field id: ${source.id}`
            );
        }

        fieldIds.add(source.id);

        const field = {
            ...source,
            name: source.name || source.id,
            type: source.type || "field",
            offsetBits: offset
        };

        field.sizeBits = sizeOf(field);

        prepareSubfields(field);

        offset += field.sizeBits;

        return field;
    });

    const compactHeader =
        data.frame.layout.compactHeader === true;

    const header = compactHeader ? fields[0] : null;

    if (
        compactHeader &&
        header?.id !== "header"
    ) {
        throw new Error(
            "With compactHeader enabled, the first field must have id: header"
        );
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

    return {
        rowWidth,
        fields,
        totalBits: offset,
        compactHeader,
        header,
        extensions,
        visualEnd
    };
}