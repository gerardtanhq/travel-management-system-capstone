import { useState } from "react";

export default function TravelImage({ src, alt, className }) {
    const [hasError, setHasError] = useState(false);

    if (!src || hasError) {
        return (
            <div className={`${className} travel-image-placeholder`}>
                No image available
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            onError={() => setHasError(true)}
        />
    );
}