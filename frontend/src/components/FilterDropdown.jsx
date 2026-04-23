import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { useInvoices } from '../context/InvoiceContext';

export default function FilterDropdown() {
  const { filter, setFilter } = useInvoices();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const options = ['all', 'draft', 'pending', 'paid'];

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (option) => {
    setFilter(option);
    setOpen(false);
  };

  const displayLabel = filter === 'all' ? 'Filter by status' : `Filter: ${filter.charAt(0).toUpperCase() + filter.slice(1)}`;

  return (
    <div ref={ref} className="relative w-full sm:w-auto">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-3 px-4 sm:px-0 py-3 sm:py-0 
                   font-bold text-dark-1 dark:text-white hover:text-purple transition-colors
                   bg-white dark:bg-dark-3 sm:bg-transparent rounded-lg sm:rounded-none
                   border border-light-2 dark:border-dark-5 sm:border-none"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="hidden sm:inline text-sm">{displayLabel}</span>
        <span className="sm:hidden text-sm font-bold">{displayLabel}</span>
        <ChevronDown 
          size={18} 
          className={`transition-transform duration-200 text-purple flex-shrink-0 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className="absolute top-full mt-2 sm:mt-4 left-0 sm:left-1/2 sm:-translate-x-1/2 
                     right-0 sm:right-auto w-full sm:w-56 
                     bg-white dark:bg-dark-4 rounded-lg shadow-2xl p-4 sm:p-6 z-50
                     border border-light-2 dark:border-dark-5"
          role="listbox"
        >
          {options.map(option => (
            <label
              key={option}
              className="flex items-center gap-3 sm:gap-4 cursor-pointer py-2 sm:py-3 px-2 sm:px-0
                         mb-1 last:mb-0 group hover:bg-light-1 dark:hover:bg-dark-3 rounded-md transition-colors"
              role="option"
              aria-selected={filter === option}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={filter === option}
                onChange={() => toggleOption(option)}
              />
              <span className={`w-5 h-5 rounded-sm border-2 flex items-center justify-center transition-colors flex-shrink-0
                ${filter === option
                  ? 'bg-purple border-purple'
                  : 'border-light-2 dark:border-dark-5 group-hover:border-purple'
                }`}
              >
                {filter === option && (
                  <Check size={16} className="text-white" strokeWidth={3} />
                )}
              </span>
              <span className="text-sm font-bold text-dark-1 dark:text-white capitalize">
                {option === 'all' ? 'All' : option}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
