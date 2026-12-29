"use client";

import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { searchHits } from "@/lib/search";

const SUGGESTIONS = [
  "Hemit Patel",
  "Hemit Patel writing",
  "DailySAT",
  "Talem",
  "Hemit Patel GitHub",
  "AI and work",
  "projects",
  "contact",
];

export function SearchBox({
  initialQuery = "",
  autoFocus = false,
  compact = false,
  showHomeActions = false,
}: {
  initialQuery?: string;
  autoFocus?: boolean;
  compact?: boolean;
  showHomeActions?: boolean;
}) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const boxRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, []);

  const suggestions = SUGGESTIONS.filter((item) => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return item.toLowerCase().includes(needle);
  });

  const showingSuggestions = open && suggestions.length > 0;

  function go(value: string) {
    const next = value.trim() || "Hemit Patel";
    setOpen(false);
    setActiveIndex(-1);
    router.push(`/search?q=${encodeURIComponent(next)}`);
  }

  function lucky(value: string) {
    const next = value.trim() || "Hemit Patel";
    const first = searchHits(next)[0];
    setOpen(false);
    setActiveIndex(-1);
    if (!first) {
      router.push(`/search?q=${encodeURIComponent(next)}`);
      return;
    }
    if (first.external) {
      window.location.assign(first.href);
      return;
    }
    router.push(first.href);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (showingSuggestions && activeIndex >= 0) {
      go(suggestions[activeIndex]);
      return;
    }
    go(query);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!showingSuggestions) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        index <= 0 ? suggestions.length - 1 : index - 1,
      );
    }
  }

  return (
    <form
      ref={boxRef}
      className={`search-form ${compact ? "compact" : ""} ${showingSuggestions ? "suggesting" : ""}`}
      onSubmit={onSubmit}
      role="search"
    >
      <div
        className={`search-box ${compact ? "compact" : ""} ${showingSuggestions ? "open" : ""}`}
      >
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="#9aa0a6"
              d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
            />
          </svg>
        </span>
        <input
          ref={inputRef}
          value={query}
          autoFocus={autoFocus}
          placeholder="Search Hemit Patel"
          aria-label="Search Hemit Patel"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={showingSuggestions}
          aria-activedescendant={
            activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button
            type="button"
            className="clear"
            aria-label="Clear"
            onClick={() => {
              setQuery("");
              setOpen(true);
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
          >
            ×
          </button>
        )}
        <span className="search-tools" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path
              fill="#8ab4f8"
              d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V22h2v-3.08A7 7 0 0 0 19 12h-2z"
            />
          </svg>
        </span>
        {showingSuggestions && (
          <ul className="suggest" id={listId} role="listbox">
            {suggestions.map((item, index) => (
              <li key={item} role="presentation">
                <button
                  type="button"
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={index === activeIndex ? "active" : ""}
                  onClick={() => go(item)}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path
                      fill="#9aa0a6"
                      d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
                    />
                  </svg>
                  {item}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {showHomeActions && (
        <div className="home-actions">
          <button type="submit">Google Search</button>
          <button type="button" onClick={() => lucky(query)}>
            I&apos;m Feeling Lucky
          </button>
        </div>
      )}
    </form>
  );
}
