import { useState } from "react";
import { AddEntityCategoryTestId, AddEntitySubmitTestId } from "./testIds.js";
import { getNames } from "country-list";

export default function AddEntityForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [country, setCountry] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState("");
  const [nights, setNights] = useState("");
  const [imageURL, setImageURL] = useState("");
  const [itinerary, setItinerary] = useState([]);
  const countries = getNames();

  
const handleSubmit = async (event) => {
  event.preventDefault();

  const success = await onAdd({
    title,
    country,
    price,
    description,
    travelPeriod: `${days} Days ${nights} Nights`,
    imageURL,
    itinerary: Array.from(
      { length: Number(days) },
      (_, index) => itinerary[index] ?? "",
    ),
  });

  if (!success) return;

  setTitle("");
  setCountry("");
  setPrice("");
  setDescription("");
  setDays("");
  setNights("");
  setImageURL("");
  setItinerary([]);
};

  return (
    <form className="add-travel-form" onSubmit={handleSubmit}>
      <h2>Add Travel</h2>

      <input
        type="text"
        placeholder="Travel title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
      />

      <input
        type="text"
        placeholder="Country"
        list="countries"
        data-testid={AddEntityCategoryTestId}
        value={country}
        onChange={(event) => setCountry(event.target.value)}
        required
      />

      <datalist id="countries">
        {countries.map((countryName) => (
          <option key={countryName} value={countryName} />
        ))}
      </datalist>

      <input
        type="number"
        placeholder="Price"
        value={price}
        onChange={(event) => setPrice(event.target.value)}
        required
      />

      <textarea
        placeholder="Travel description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        required
      />

      <div className="travel-period-inputs">
        <input
          type="number"
          placeholder="Days"
          min="1"
          value={days}
          onChange={(event) => setDays(event.target.value)}
          required
        />

        <span> Days </span>

        <input
          type="number"
          placeholder="Nights"
          min="0"
          value={nights}
          onChange={(event) => setNights(event.target.value)}
          required
        />

        <span> Nights</span>
      </div>

      <input
        type="text"
        placeholder="Image URL"
        value={imageURL}
        onChange={(event) => setImageURL(event.target.value)}
        required
      />

      {Number(days) > 0 && (
        <div>
          <h3>Travel Itinerary (Optional)</h3>

          {Array.from({ length: Number(days) }, (_, index) => (
            <div key={index}>
              <label>Day {index + 1}</label>

              <textarea
                placeholder={`Enter activities for Day ${index + 1}`}
                value={itinerary[index] || ""}
                onChange={(event) => {
                  const updated = [...itinerary];
                  updated[index] = event.target.value;
                  setItinerary(updated);
                }}
              />
            </div>
          ))}
        </div>
      )}

      <button type="submit" data-testid={AddEntitySubmitTestId}>
        Add
      </button>
    </form>
  );
}
