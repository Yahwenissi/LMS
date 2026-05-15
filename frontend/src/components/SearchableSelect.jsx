import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown } from 'lucide-react';

export default function SearchableSelect({ options, value, onChange, placeholder, filterKey }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = options.filter((o) =>
    String(o[filterKey]).toLowerCase().includes(query.toLowerCase())
  );

  const selected = options.find((o) => String(o.id) === String(value));

  return (
    <div ref={ref} className="relative">
      <div
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl bg-white flex items-center gap-2 cursor-pointer outline-none focus:ring-2 focus:ring-blue-400"
      >
        <Search className="h-4 w-4 text-gray-400 shrink-0" />
        <span className={`flex-1 text-sm ${selected ? 'text-gray-900' : 'text-gray-400'}`}>
          {selected ? selected[filterKey] : placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </div>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-60 overflow-auto">
          <div className="p-2 border-b border-gray-100">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type to search..."
              className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-sm text-gray-400 text-center">No results</div>
          ) : (
            filtered.map((o) => (
              <div
                key={o.id}
                onClick={() => { onChange(o.id); setOpen(false); setQuery(''); }}
                className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-blue-50 transition-colors ${
                  String(o.id) === String(value) ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
                }`}
              >
                {o[filterKey]}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
