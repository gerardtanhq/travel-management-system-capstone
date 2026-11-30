import { useState, useEffect } from 'react';
import { API_URL } from './config.js';
import { getNames } from 'country-list';

export default function EditTravelForm({ travel, onSave, onCancel }) {
  const countries = getNames();

  const travelPeriodParts = travel.travelPeriod.split(" ");

  const [title, setTitle] = useState(travel.title);
  const [country, setCountry] = useState(travel.country);
  const [price, setPrice] = useState(travel.price);
  const [description, setDescription] = useState(travel.description);
  const [days, setDays] = useState(travelPeriodParts[0]);
  const [nights, setNights] = useState(travelPeriodParts[2]);
  const [imageURL, setImageURL] = useState(travel.imageURL);
  const [itinerary, setItinerary] = useState([]);
  const [itineraryLoading, setItineraryLoading] = useState(true);
  const [itineraryError, setItineraryError] = useState("");

  useEffect(() => {
    const loadItinerary = async () => {
      try {
        const response = await fetch(`${API_URL}/itinerary/${travel.travelID}`);

        if (!response.ok) {
          throw new Error("Unable to load itinerary");
        }

        const data = await response.json();

        const activities = [];

        data.forEach((item) => {
          activities[item.day - 1] = item.activity;
        });

        setItinerary(activities);
      } catch (error) {
        setItineraryError(error.message);
      } finally {
        setItineraryLoading(false);
      }
    };

    loadItinerary();
  }, [travel.travelID]);

  const handleSubmit = (event) => {
    event.preventDefault();

    onSave({
      travelID: travel.travelID,
      title,
      country,
      price: Number(price),
      description,
      travelPeriod: `${days} Days ${nights} Nights`,
      imageURL,
      itinerary: itinerary.slice(0, Number(days)),
    });
  };

  return (
    <form className="edit-travel-form" onSubmit={handleSubmit}>
      <h2>Edit Travel</h2>

      <div className="edit-field">
        <label htmlFor="edit-title">Travel Title</label>
        <input
          id="edit-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </div>

      <div className="edit-field">
        <label htmlFor="edit-country">Country</label>
        <input
          id="edit-country"
          type="text"
          list="edit-countries"
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          required
        />
        <datalist id="edit-countries">
          {countries.map((countryName) => (
            <option key={countryName} value={countryName} />
          ))}
        </datalist>
      </div>

      <div className="edit-field">
        <label htmlFor="edit-price">Price</label>
        <input
          id="edit-price"
          type="number"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          required
        />
      </div>

      <div className="edit-field">
        <label htmlFor="edit-description">Travel Description</label>
        <textarea
          id="edit-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />
      </div>

      <div className="travel-period-inputs">
        <div className="edit-field">
          <label htmlFor="edit-days">Days</label>
          <input
            id="edit-days"
            type="number"
            min="1"
            value={days}
            onChange={(event) => setDays(event.target.value)}
            required
          />
        </div>

        <div className="edit-field">
          <label htmlFor="edit-nights">Nights</label>
          <input
            id="edit-nights"
            type="number"
            min="0"
            value={nights}
            onChange={(event) => setNights(event.target.value)}
            required
          />
        </div>
      </div>

      <div className="edit-field">
        <label htmlFor="edit-image-url">Image URL</label>
        <input
          id="edit-image-url"
          type="text"
          value={imageURL}
          onChange={(event) => setImageURL(event.target.value)}
          required
        />
      </div>

      <div className="edit-itinerary">
        <h3>Travel Itinerary (Optional)</h3>

        {itineraryLoading ? (
          <p>Loading itinerary...</p>
        ) : itineraryError ? (
          <p>{itineraryError}</p>
        ) : (
          Array.from({ length: Number(days) }, (_, index) => (
            <div key={index}>
              <label htmlFor={`edit-day-${index + 1}`}>Day {index + 1}</label>

              <textarea
                id={`edit-day-${index + 1}`}
                placeholder={`Enter activities for Day ${index + 1}`}
                value={itinerary[index] || ""}
                onChange={(event) => {
                  const updated = [...itinerary];
                  updated[index] = event.target.value;
                  setItinerary(updated);
                }}
              />
            </div>
          ))
        )}
      </div>

      <div className="edit-form-actions">
        <button className="cancel-button" type="button" onClick={onCancel}>
          Cancel
        </button>

        <button type="submit">Save Changes</button>
      </div>
    </form>
  );
}