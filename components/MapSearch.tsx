
import React, { useState, useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { Search, Loader2, X, MapPin } from 'lucide-react';
import * as L from 'leaflet';
import { useLanguage } from '../contexts/LanguageContext';

interface SearchResult {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
}

export const MapSearch: React.FC = () => {
  const map = useMap();
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Disable map interactions when clicking the search bar
  useEffect(() => {
    if (containerRef.current) {
      L.DomEvent.disableClickPropagation(containerRef.current);
      L.DomEvent.disableScrollPropagation(containerRef.current);
    }
  }, []);

  // Debounced Search
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.length > 2) {
        setIsSearching(true);
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
          );
          const data = await response.json();
          setResults(data);
          setShowResults(true);
        } catch (error) {
          console.error('Search failed:', error);
          setResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (result: SearchResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    
    map.flyTo([lat, lng], 16, {
      duration: 1.5
    });
    
    setShowResults(false);
    setQuery(result.display_name.split(',')[0]); // Keep short name in input
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

  return (
    <div 
      ref={containerRef}
      className="absolute top-4 left-4 z-[400] w-[calc(100%-2rem)] max-w-sm md:left-14 md:w-80 font-sans"
    >
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
          {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="block w-full p-3 pl-10 pr-10 text-sm text-gray-900 border border-gray-200 rounded-lg bg-white shadow-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder-gray-400"
          onFocus={() => {
            if (results.length > 0) setShowResults(true);
          }}
        />
        {query && (
          <button 
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {showResults && results.length > 0 && (
        <div className="absolute z-10 w-full mt-2 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <ul className="py-1 text-sm text-gray-700 max-h-60 overflow-y-auto">
            {results.map((result) => (
              <li key={result.place_id}>
                <button
                  type="button"
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 hover:text-blue-700 transition-colors flex items-start gap-3 border-b border-gray-50 last:border-none"
                  onClick={() => handleSelect(result)}
                >
                  <MapPin className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" />
                  <span className="line-clamp-2">{result.display_name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {showResults && query.length > 2 && results.length === 0 && !isSearching && (
        <div className="absolute z-10 w-full mt-2 bg-white rounded-lg shadow-xl border border-gray-100 p-3 text-center text-sm text-gray-500">
           {t('noResults')}
        </div>
      )}
    </div>
  );
};
