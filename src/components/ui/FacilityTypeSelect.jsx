import { useEffect, useMemo, useRef, useState } from "react";

import { FACILITY_GROUPS, findFacilityItem } from "../../data/facilityTypes";

// Categorized replacement for a plain <select> — three collapsible groups
// (Hospitals / Clinics / Diagnostics), 25 items each. Built as a button +
// floating panel (same "card that appears below a control" pattern as the
// location `.ac` autocomplete) rather than <optgroup>, since native option
// groups can't be collapsed and don't take custom styling.
export function FacilityTypeSelect({ id, value, onChange, hasError }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [openGroups, setOpenGroups] = useState(
    () => new Set([findFacilityItem(value)?.group.key ?? FACILITY_GROUPS[0].key]),
  );
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  const selected = findFacilityItem(value);
  const trimmedQuery = query.trim().toLowerCase();

  const visibleGroups = useMemo(() => {
    if (!trimmedQuery) return FACILITY_GROUPS;
    return FACILITY_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.toLowerCase().includes(trimmedQuery),
      ),
    })).filter((group) => group.items.length > 0);
  }, [trimmedQuery]);

  const toggleGroup = (key) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const pick = (itemValue) => {
    onChange(itemValue);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className="fsel-wrap" ref={wrapRef}>
      <button
        type="button"
        id={id}
        className={`fsel ${hasError ? "bad" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="fsel-val">
          <i className={`ti ${selected?.group.icon ?? "ti-building"}`} />
          {selected?.label ?? "Select a facility type"}
        </span>
        <i className={`ti ti-chevron-down fsel-chev ${open ? "open" : ""}`} />
      </button>

      {open && (
        <div className="fsel-panel" role="listbox">
          <div className="fsel-search">
            <i className="ti ti-search" />
            <input
              type="text"
              autoFocus
              placeholder="Search facility type…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="fsel-groups">
            {visibleGroups.length === 0 && (
              <div className="fsel-empty">No facility type matches “{query}”.</div>
            )}
            {visibleGroups.map((group) => {
              const isOpen = trimmedQuery ? true : openGroups.has(group.key);
              return (
                <div className="fsel-group" key={group.key}>
                  <button
                    type="button"
                    className="fsel-ghead"
                    aria-expanded={isOpen}
                    onClick={() => toggleGroup(group.key)}
                  >
                    <span className="fsel-gleft">
                      <i className={`ti ${group.icon}`} />
                      {group.label}
                    </span>
                    
                  </button>
                  {isOpen && (
                    <div className="fsel-gbody">
                      {group.items.map((item) => (
                        <div
                          key={item.value}
                          role="option"
                          aria-selected={item.value === value}
                          className={`fsel-item ${item.value === value ? "on" : ""}`}
                          onMouseDown={() => pick(item.value)}
                        >
                          {item.label}
                          {item.value === value && <i className="ti ti-check" />}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
