import { Search } from "lucide-react";

const SearchBar = ({ value, onChange, placeholder = "Search by customer name, email, phone, or order ID..." }) => {
  return (
    <div className="relative flex-1 min-w-[220px]">
      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
      />
    </div>
  );
};

export default SearchBar;
