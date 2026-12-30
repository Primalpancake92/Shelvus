import { useId, useRef } from "react";
import Icon from "./Icon";

// A dropdown that looks the same in every browser, because the open list of a
// normal <select> cannot be styled in Firefox. The list is a popover, so the browser
// opens it, keeps it above modals, and closes it on Escape or a click elsewhere.
// options: [{ value, label }]
export default function Select({ label, options, value, onChange, disabled = false }) {
    const id = useId();
    const listRef = useRef(null);
    const anchorName = `--select-${id}`;
    const selectedOption = options.find((option) => option.value === value);

    const chooseOption = (newValue) => {
        onChange(newValue);
        listRef.current.hidePopover();
    };

    // Moves to the selected option when the list opens, so the arrow keys start there.
    const handleToggle = (event) => {
        if (event.newState === "open") {
            listRef.current.querySelector("[aria-selected='true']")?.focus();
        }
    };

    const handleButtonKeyDown = (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            listRef.current.showPopover();
        }
    };

    const handleListKeyDown = (event) => {
        // Closing puts focus back on the button, so Tab carries on from there.
        if (event.key === "Tab") {
            listRef.current.hidePopover();
            return;
        }

        const items = [...listRef.current.children];
        const current = items.indexOf(document.activeElement);
        const nextItems = {
            ArrowDown: items[Math.min(current + 1, items.length - 1)],
            ArrowUp: items[Math.max(current - 1, 0)],
            Home: items[0],
            End: items[items.length - 1]
        };

        if (nextItems[event.key]) {
            event.preventDefault();
            nextItems[event.key].focus();
        }
    };

    return (
        <div>
            <span id={`${id}-label`} className="text-lg text-muted">{label}</span>
            <button id={`${id}-button`} type="button" disabled={disabled}
            popoverTarget={`${id}-list`} onKeyDown={handleButtonKeyDown} aria-haspopup="listbox"
            aria-labelledby={`${id}-label ${id}-button`} style={{ anchorName }}
            className="mt-4 flex w-full cursor-pointer items-center justify-between rounded-full
            border border-foreground/15 bg-white py-3 pl-5 pr-4 font-semibold outline-none
            transition-colors focus-visible:border-primary disabled:cursor-not-allowed
            disabled:opacity-60">
                {selectedOption?.label}
                <Icon name="chevronDown" className="h-5 w-5 text-muted" />
            </button>

            {/* Placed under the button and as wide as it, or above it if there is no room. */}
            <div ref={listRef} id={`${id}-list`} popover="auto" role="listbox"
            aria-labelledby={`${id}-label`} onToggle={handleToggle} onKeyDown={handleListKeyDown}
            style={{ positionAnchor: anchorName }}
            className="inset-auto m-0 my-2 w-[anchor-size(width)] rounded-3xl border
            border-foreground/15 bg-white p-2 text-foreground
            shadow-[0_8px_16px_rgba(40,62,53,0.12)] [position-area:bottom]
            [position-try-fallbacks:flip-block]">
                {options.map((option) => (
                    <button key={option.value} type="button" role="option" tabIndex={-1}
                    aria-selected={option.value === value} onClick={() => chooseOption(option.value)}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-full px-3 py-2
                    font-semibold outline-none hover:bg-gray-100 focus-visible:bg-gray-100
                    aria-selected:bg-secondary focus-visible:ring-2 focus-visible:ring-primary/50">
                        <Icon name="check" className={`h-4 w-4 ${option.value === value
                            ? "" : "invisible"}`} />
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
