import { useId, useRef } from "react";
import { Search, X } from "lucide-react";
import "../css/SearchInput.css";

interface SearchInputProps {
    label: string;
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
}

function SearchInput({
    label,
    placeholder,
    value,
    onChange,
}: SearchInputProps) {

    // Generate a unique ID to associate the label with the input
    const inputId = useId();

    // Reference to restore keyboard focus after clearing the search
    const searchInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="search-input">

            <label htmlFor={inputId}>
                {label}
            </label>

           
            <div className="search-input-wrapper">

                <Search
                    size={18}
                    className="search-input-icon"
                    aria-hidden="true"
                />

                <input
                    ref={searchInputRef}
                    id={inputId}
                    type="search"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Escape") {
                            e.preventDefault();
                            onChange("");
                        }
                    }}
                />

                {/* Display the clear button only when the input has text */}
                {value !== "" && (
                    <button
                        type="button"
                        className="search-input-clear-btn"
                        aria-label="Clear search"
                        onClick={() => {
                            onChange("");
                            searchInputRef.current?.focus();
                        }}
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                )}

            </div>
        </div>
    );
}

export default SearchInput;