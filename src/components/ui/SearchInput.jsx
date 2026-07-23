export function SearchInput({ value, onChange, placeholder = "Search…", className = "" }) {
  return (
    <div className={`search ${className}`}>
      <i className="ti ti-search search-icon" />
      <input
        type="text"
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
    </div>
  );
}
