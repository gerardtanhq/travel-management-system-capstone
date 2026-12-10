import { useDispatch, useSelector } from "react-redux";
import { useState, useEffect } from "react";
import EntitiesList from "../EntitiesList.js";
import AddEntityForm from "../AddEntityForm.js";
import FilterEntitiesForm from "../FilterEntitiesForm.js";
import {
    addTravel,
    setTravels,
    updateTravel,
    deleteTravel,
    toggleSelectedEntity,
    clearSelectedEntities,
} from "../features/travel/travelSlice.js";
import Navbar from "../Navbar.js";
import LoginForm from "../LoginForm";
import { API_URL } from "../config.js";
import EditTravelForm from "../EditTravelForm.js";

export default function HomePage() {
    const dispatch = useDispatch();

    const [editingTravel, setEditingTravel] = useState(null);
    const [deletingTravelID, setDeletingTravelID] = useState(null);
    const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
    const [bulkDeleteCount, setBulkDeleteCount] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isBulkDeleting, setIsBulkDeleting] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeSearch, setActiveSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState("");
    const [searchRetry, setSearchRetry] = useState(0);

    const token = useSelector((state) => state.auth.token);
    const entities = useSelector((state) => state.travel.entities);
    const selectedCountries = useSelector(
        (state) => state.travel.selectedCountries,
    );
    const selectedEntities = useSelector(
        (state) => state.travel.selectedEntities,
    );

    useEffect(() => {
        const loadTravels = async () => {
            const response = await fetch(`${API_URL}/travel`);
            const data = await response.json();

            if (response.ok) {
                dispatch(setTravels(data));
            }
        };

        loadTravels();
    }, [dispatch]);

    useEffect(() => {
        if (!activeSearch) return;

        const controller = new AbortController();

        const loadSearchResults = async () => {
            setSearchLoading(true);
            setSearchError("");

            try {
                const response = await fetch(
                    `${API_URL}/travel/search?description=${encodeURIComponent(activeSearch)}`,
                    { signal: controller.signal },
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to search travel listings.",
                    );
                }

                if (!controller.signal.aborted) {
                    setSearchResults(data);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setSearchError(
                        error instanceof TypeError ||
                            error instanceof SyntaxError
                            ? "Unable to search travel listings. Please try again."
                            : error.message,
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setSearchLoading(false);
                }
            }
        };

        loadSearchResults();

        return () => controller.abort();
    }, [activeSearch, entities, searchRetry]);

    const countries = [...new Set(entities.map((entity) => entity.country))];

    const displayedEntities = activeSearch ? searchResults : entities;

    const filteredEntities =
        selectedCountries.length === 0
            ? displayedEntities
            : displayedEntities.filter((entity) =>
                  selectedCountries.includes(entity.country),
              );

    const visibleSelectedCount = filteredEntities.filter((entity) =>
        selectedEntities.includes(entity.travelID),
    ).length;

    const hiddenSelectedCount = selectedEntities.length - visibleSelectedCount;

    const selectedTravels = entities.filter((entity) =>
        selectedEntities.includes(entity.travelID),
    );

    const toTitleCase = (text) =>
        text
            .toLowerCase()
            .split(" ")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");

    const handleClearSearch = () => {
        setSearchQuery("");
        setActiveSearch("");
        setSearchResults([]);
        setSearchLoading(false);
        setSearchError("");
    };

    const handleSearch = (event) => {
        event.preventDefault();

        const query = searchQuery.trim();

        if (!query) {
            handleClearSearch();
            return;
        }

        if (query === activeSearch) {
            if (searchError && !searchLoading) {
                setSearchRetry((previous) => previous + 1);
            }
            return;
        }

        setSearchResults([]);
        setSearchError("");
        setSearchLoading(true);
        setActiveSearch(query);
    };

    const handleAdd = async (newTravel) => {
        let data;

        try {
            const response = await fetch(`${API_URL}/travel`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: toTitleCase(newTravel.title),
                    description: newTravel.description,
                    price: Number(newTravel.price),
                    country: toTitleCase(newTravel.country),
                    travelPeriod: newTravel.travelPeriod,
                    imageURL: newTravel.imageURL,
                    itinerary: newTravel.itinerary || [],
                }),
            });

            data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to add travel.");
                return false;
            }
        } catch (error) {
            console.error("Error adding travel:", error);
            alert("Unable to connect to the server. Please try again.");
            return false;
        }

        const travelToAdd = {
            travelID: data.travelID,
            title: toTitleCase(newTravel.title),
            description: newTravel.description,
            price: Number(newTravel.price),
            country: toTitleCase(newTravel.country),
            travelPeriod: newTravel.travelPeriod,
            imageURL: newTravel.imageURL,
        };

        dispatch(addTravel(travelToAdd));
        return true;
    };

    const handleDelete = (travelID) => setDeletingTravelID(travelID);

    const confirmDelete = async () => {
        if (isDeleting) return;

        setIsDeleting(true);

        try {
            const response = await fetch(
                `${API_URL}/travel/${deletingTravelID}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            if (!response.ok) {
                alert("Unable to delete travel listing.");
                return;
            }

            dispatch(deleteTravel(deletingTravelID));
            setDeletingTravelID(null);
        } catch (error) {
            alert("Unable to connect to the server.");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleDeleteSelected = () => {
        if (selectedEntities.length > 0) {
            setBulkDeleteCount(selectedEntities.length);
            setShowBulkDeleteModal(true);
        }
    };

    const confirmBulkDelete = async () => {
        if (isBulkDeleting) return;

        setIsBulkDeleting(true);

        let failed = 0;
        const travelIDs = [...selectedEntities];

        for (const travelID of travelIDs) {
            try {
                const response = await fetch(`${API_URL}/travel/${travelID}`, {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    dispatch(deleteTravel(travelID));
                } else {
                    failed++;
                }
            } catch (error) {
                failed++;
            }
        }

        setIsBulkDeleting(false);
        setShowBulkDeleteModal(false);

        if (failed > 0) {
            alert(`${failed} travel listing(s) could not be deleted.`);
        }
    };

    const handleSelectEntity = (travelID) =>
        dispatch(toggleSelectedEntity(travelID));

    const handleEdit = (travel) => setEditingTravel(travel);

    const handleSaveEdit = async (updatedTravel) => {
        try {
            const response = await fetch(
                `${API_URL}/travel/${updatedTravel.travelID}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        title: toTitleCase(updatedTravel.title),
                        description: updatedTravel.description,
                        price: Number(updatedTravel.price),
                        country: toTitleCase(updatedTravel.country),
                        travelPeriod: updatedTravel.travelPeriod,
                        imageURL: updatedTravel.imageURL,
                        itinerary: updatedTravel.itinerary,
                    }),
                },
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to update travel.");
                return;
            }

            dispatch(
                updateTravel({
                    ...updatedTravel,
                    title: toTitleCase(updatedTravel.title),
                    country: toTitleCase(updatedTravel.country),
                    price: Number(updatedTravel.price),
                }),
            );

            setEditingTravel(null);
        } catch (error) {
            console.error("Error updating travel:", error);
            alert("Unable to complete the update request. Please try again.");
        }
    };

    return (
        <div className="app-container">
            <h1>SP Travel</h1>

            <Navbar />

            <LoginForm />

            {token && <AddEntityForm onAdd={handleAdd} />}

            {token && deletingTravelID !== null && (
                <div className="modal-overlay">
                    <div className="modal-content delete-modal">
                        <h2>Delete Travel Listing</h2>

                        <p>Are you sure you want to delete this listing?</p>
                        <p>This action cannot be undone.</p>

                        <div className="delete-modal-actions">
                            <button
                                className="cancel-button"
                                onClick={() => setDeletingTravelID(null)}
                                disabled={isDeleting}
                            >
                                No
                            </button>

                            <button
                                onClick={confirmDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {token && showBulkDeleteModal && (
                <div className="modal-overlay">
                    <div className="modal-content delete-modal">
                        <h2>Delete Selected Travel Listings</h2>

                        <p>
                            Are you sure you want to delete the selected travel
                            listings?
                        </p>
                        <p>Selected listings: {bulkDeleteCount}</p>
                        {hiddenSelectedCount > 0 && (
                            <p>
                                {hiddenSelectedCount} selected outside the
                                current view.
                            </p>
                        )}

                        <ul className="bulk-delete-list">
                            {selectedTravels.map((travel) => (
                                <li key={travel.travelID}>
                                    {travel.title} — {travel.country} (ID:{" "}
                                    {travel.travelID})
                                </li>
                            ))}
                        </ul>
                        <p>This action cannot be undone.</p>

                        <div className="delete-modal-actions">
                            <button
                                className="cancel-button"
                                onClick={() => setShowBulkDeleteModal(false)}
                                disabled={isBulkDeleting}
                            >
                                No
                            </button>
                            <button
                                onClick={confirmBulkDelete}
                                disabled={isBulkDeleting}
                            >
                                {isBulkDeleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {token && editingTravel && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <EditTravelForm
                            travel={editingTravel}
                            onSave={handleSaveEdit}
                            onCancel={() => setEditingTravel(null)}
                        />
                    </div>
                </div>
            )}

            <div className="content-layout">
                <FilterEntitiesForm
                    countries={countries}
                    selectedCountries={selectedCountries}
                    onDeleteSelected={handleDeleteSelected}
                    isAdmin={Boolean(token)}
                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}
                    onSearch={handleSearch}
                    onClearSearch={handleClearSearch}
                    searchLoading={searchLoading}
                    selectedCount={selectedEntities.length}
                    hiddenSelectedCount={hiddenSelectedCount}
                    onClearSelections={() => dispatch(clearSelectedEntities())}
                />

                <div>
                    {activeSearch && searchLoading ? (
                        <p>Searching travel listings...</p>
                    ) : activeSearch && searchError ? (
                        <p role="alert">{searchError}</p>
                    ) : activeSearch && filteredEntities.length === 0 ? (
                        <p>No matching travel listings found.</p>
                    ) : (
                        <EntitiesList
                            entities={filteredEntities}
                            onDelete={handleDelete}
                            onEdit={handleEdit}
                            isAdmin={Boolean(token)}
                            selectedEntities={selectedEntities}
                            onSelectEntity={handleSelectEntity}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
