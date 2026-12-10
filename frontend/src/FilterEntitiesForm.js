import { useDispatch } from 'react-redux';
import { toggleCountry } from './features/travel/travelSlice.js';
import { FilterCategoryTestId, DeleteSelectedTestId } from './testIds.js';

export default function FilterEntitiesForm({ countries, selectedCountries, onDeleteSelected, isAdmin, searchQuery, onSearchQueryChange, onSearch, onClearSearch, searchLoading, selectedCount, hiddenSelectedCount, onClearSelections }
) {
    const dispatch = useDispatch();

    return (
        <div className="filter-options">
            <form className="search-form" onSubmit={onSearch}>
                <h2>Search Travels</h2>

                <input
                    type="text"
                    placeholder="Search travel listings..."
                    maxLength={255}
                    aria-label="Search by title, country or description"
                    value={searchQuery}
                    onChange={(event) =>
                        onSearchQueryChange(event.target.value)
                    }
                />

                <button type="submit" disabled={searchLoading}>
                    {searchLoading ? "Searching..." : "Search"}
                </button>

                <button
                    type="button"
                    className="cancel-button"
                    onClick={onClearSearch}
                >
                    Clear Search
                </button>
            </form>

            <h2>Filter Countries</h2>

            {countries.map((country) => (
                <label key={country}>
                    <input
                        type="checkbox"
                        data-testid={FilterCategoryTestId}
                        checked={selectedCountries.includes(country)}
                        onChange={() => dispatch(toggleCountry(country))}
                    />

                    {country}
                </label>
            ))}

            {isAdmin && (
                <>
                    <p>Selected listings: {selectedCount}</p>

                    {hiddenSelectedCount > 0 && (
                        <p>
                            {hiddenSelectedCount} selected outside the current
                            view
                        </p>
                    )}

                    <button
                        className="cancel-button"
                        onClick={onClearSelections}
                        disabled={selectedCount === 0}
                    >
                        Clear Selections
                    </button>

                    <button
                        data-testid={DeleteSelectedTestId}
                        onClick={onDeleteSelected}
                        disabled={selectedCount === 0}
                    >
                        Delete Selected
                    </button>
                </>
            )}
        </div>
    );
}