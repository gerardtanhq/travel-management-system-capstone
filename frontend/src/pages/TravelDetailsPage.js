import { Link, useParams } from "react-router-dom";
import Navbar from "../Navbar.js";
import TravelImage from "../TravelImage.js";
import { useState, useEffect } from "react";
import { API_URL } from "../config.js";

export default function TravelDetailsPage() {
    const { travelID } = useParams();

    const [travel, setTravel] = useState(null);
    const [travelLoading, setTravelLoading] = useState(true);

    useEffect(() => {
        const loadTravel = async () => {
            setTravelLoading(true);

            try {
                const response = await fetch(`${API_URL}/travel/${travelID}`);

                if (!response.ok) {
                    throw new Error("Unable to load travel");
                }

                const data = await response.json();
                setTravel(data);
            } catch (error) {
                console.error("Error loading travel:", error);
                setTravel(null);
            } finally {
                setTravelLoading(false);
            }
        };

        loadTravel();
    }, [travelID]);

    const [itinerary, setItinerary] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const loadItinerary = async () => {
            setLoading(true);
            setError(false);

            try {
                const response = await fetch(
                    `${API_URL}/itinerary/${travelID}`,
                );

                if (!response.ok) {
                    throw new Error("Unable to load itinerary");
                }

                const data = await response.json();
                setItinerary(data);
            } catch (error) {
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        loadItinerary();
    }, [travelID]);

    if (travelLoading) {
        return (
            <div className="app-container">
                <h1>Loading travel details...</h1>
            </div>
        );
    }

    if (!travel) {
        return (
            <div className="app-container">
                <h1>Travel Details Not Found</h1>
            </div>
        );
    }

    return (
        <div className="app-container">
            <h1>Travel Details</h1>
            <Navbar />

            <div className="travel-details-card">
                <TravelImage
                    key={travel.imageURL}
                    src={travel.imageURL}
                    alt={travel.title}
                    className="travel-image"
                />
                <p>
                    <strong>Travel Title:</strong> <span>{travel.title}</span>
                </p>
                <p>
                    <strong>Country:</strong> <span>{travel.country}</span>
                </p>
                <p>
                    <strong>Price:</strong> <span>${travel.price}</span>
                </p>
                <p>
                    <strong>Travel Period:</strong>{" "}
                    <span>{travel.travelPeriod}</span>
                </p>
                <p>
                    <strong>Description:</strong>{" "}
                    <span>{travel.description}</span>
                </p>
            </div>

            {!loading && !error && itinerary.length > 0 && (
                <div className="travel-details-card">
                    <h2>Travel Itinerary</h2>

                    {loading ? (
                        <p>Loading itinerary...</p>
                    ) : error ? (
                        <p>Unable to load itinerary.</p>
                    ) : itinerary.length === 0 ? (
                        <p>Itinerary not available yet.</p>
                    ) : (
                        itinerary.map((item) => (
                            <div key={item.itineraryID}>
                                <h3>Day {item.day}</h3>
                                <p>{item.activity}</p>
                            </div>
                        ))
                    )}
                </div>
            )}
            <Link className="primary-button" to="/">
                ← Back to Home
            </Link>
        </div>
    );
}
