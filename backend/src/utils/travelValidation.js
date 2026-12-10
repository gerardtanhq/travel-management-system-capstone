const MAX_TRAVEL_DAYS = 365;
const MAX_TEXT_BYTES = 65535;

const validateText = (value, field, maxLength) => {
    if (typeof value !== "string" || !value.trim()) {
        return `${field} is required`;
    }

    if ([...value.trim()].length > maxLength) {
        return `${field} must not exceed ${maxLength} characters`;
    }

    return null;
};

const validateTravelListing = (body) => {
    const {
        title,
        description,
        price,
        country,
        travelPeriod,
        imageURL = "",
        itinerary,
    } = body;

    const titleError = validateText(title, "Title", 255);
    if (titleError) return { error: titleError };

    const countryError = validateText(country, "Country", 100);
    if (countryError) return { error: countryError };

    if (typeof description !== "string" || !description.trim()) {
        return { error: "Description is required" };
    }

    if (Buffer.byteLength(description.trim(), "utf8") > MAX_TEXT_BYTES) {
        return { error: "Description is too long" };
    }

    if (
        !["string", "number"].includes(typeof price) ||
        !/^\d+(\.\d{1,2})?$/.test(String(price).trim()) ||
        Number(price) > 99999999.99
    ) {
        return {
            error: "Price must be between 0 and 99999999.99 with up to 2 decimal places",
        };
    }

    const periodMatch =
        typeof travelPeriod === "string"
            ? /^(\d+) Days (\d+) Nights$/.exec(travelPeriod.trim())
            : null;

    if (!periodMatch) {
        return { error: "Invalid travel period format" };
    }

    const days = Number(periodMatch[1]);
    const nights = Number(periodMatch[2]);

    if (days < 1 || days > MAX_TRAVEL_DAYS || nights > days) {
        return {
            error: "Travel must be between 1 and 365 days, and nights cannot exceed days",
        };
    }

    if (typeof imageURL !== "string" || [...imageURL.trim()].length > 500) {
        return { error: "Image URL must not exceed 500 characters" };
    }

    const trimmedImageURL = imageURL.trim();

    if (trimmedImageURL) {
        try {
            const url = new URL(trimmedImageURL);

            if (!["http:", "https:"].includes(url.protocol)) {
                return { error: "Image URL must use HTTP or HTTPS" };
            }
        } catch {
            return { error: "Invalid image URL" };
        }
    }

    if (itinerary !== undefined) {
        if (
            !Array.isArray(itinerary) ||
            !itinerary.every((activity) => typeof activity === "string")
        ) {
            return {
                error: "Itinerary must be an array of activity descriptions",
            };
        }

        if (itinerary.length > days) {
            return { error: "Itinerary cannot exceed the travel duration" };
        }

        if (
            itinerary.some(
                (activity) =>
                    Buffer.byteLength(activity.trim(), "utf8") > MAX_TEXT_BYTES,
            )
        ) {
            return { error: "An itinerary activity is too long" };
        }
    }

    return {
        data: {
            title: title.trim(),
            description: description.trim(),
            price: Number(price),
            country: country.trim(),
            travelPeriod: `${days} Days ${nights} Nights`,
            imageURL: trimmedImageURL,
            itinerary: itinerary?.map((activity) => activity.trim()),
        },
    };
};

const validateItineraryEntry = (day, activity) => {
    if (
        !["string", "number"].includes(typeof day) ||
        !/^\d+$/.test(String(day)) ||
        Number(day) < 1 ||
        Number(day) > MAX_TRAVEL_DAYS
    ) {
        return "Itinerary day must be a whole number between 1 and 365";
    }

    if (typeof activity !== "string" || !activity.trim()) {
        return "Itinerary activity must be a non-empty string";
    }

    if (Buffer.byteLength(activity.trim(), "utf8") > MAX_TEXT_BYTES) {
        return "Itinerary activity is too long";
    }

    return null;
};

module.exports = {
    validateTravelListing,
    validateItineraryEntry,
};
