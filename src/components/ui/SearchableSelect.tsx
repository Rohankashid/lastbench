'use client';

import React, { useState, useRef, useEffect, useMemo, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, X, Check } from 'lucide-react';
import { SelectGroup, SelectOption } from '@/lib/constants/academic';

export interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  groups?: SelectGroup[];
  options?: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  allOptionLabel?: string; // e.g. "All Universities" for filter dropdowns
  clearable?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  buttonClassName?: string;
  id?: string;
  name?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  value,
  onChange,
  groups,
  options,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  allOptionLabel,
  clearable = false,
  disabled = false,
  required = false,
  className = '',
  buttonClassName = '',
  id,
  name,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const generatedId = useId();
  const selectId = id || generatedId;

  // Flattened list of all options to easily lookup selected label
  const allFlattenedOptions = useMemo<SelectOption[]>(() => {
    if (options && options.length > 0) return options;
    if (groups && groups.length > 0) {
      return groups.flatMap((g) => g.options);
    }
    return [];
  }, [options, groups]);

  const selectedOption = useMemo(() => {
    return allFlattenedOptions.find((opt) => opt.value === value);
  }, [allFlattenedOptions, value]);

  // Display text in button
  const displayLabel = useMemo(() => {
    if (!value) return placeholder;
    if (selectedOption) return selectedOption.label;
    return value; // fallback if existing value doesn't match predefined list
  }, [value, selectedOption, placeholder]);

  // Filter groups / options based on search query
  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return groups || [];

    return (groups || [])
      .map((group) => {
        const matchingOptions = group.options.filter(
          (opt) =>
            opt.label.toLowerCase().includes(q) ||
            opt.value.toLowerCase().includes(q) ||
            (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
        );
        return {
          ...group,
          options: matchingOptions,
        };
      })
      .filter((group) => group.options.length > 0);
  }, [groups, searchQuery]);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options || [];

    return (options || []).filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
    );
  }, [options, searchQuery]);

  const totalResultsCount = useMemo(() => {
    if (groups) {
      return filteredGroups.reduce((acc, g) => acc + g.options.length, 0);
    }
    return filteredOptions.length;
  }, [groups, filteredGroups, filteredOptions]);

  // Close on outside click or Escape
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
      // Auto focus search input
      searchInputRef.current?.focus();
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (val: string) => {
    triggerRef.current?.focus();
    onChange(val);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setSearchQuery('');
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          return;
        }
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'));
        if (!items.length) return;
        const current = items.indexOf(document.activeElement as HTMLButtonElement);
        const next = event.key === 'ArrowDown' ? current + 1 : (current <= 0 ? items.length - 1 : current - 1);
        items[next % items.length].focus();
      }}
    >
      {/* Hidden input for HTML5 form validation */}
      <input
        type="text"
        tabIndex={-1}
        name={name}
        disabled={disabled}
        onInvalid={() => triggerRef.current?.focus()}
        value={value}
        onChange={() => {}}
        required={required}
        className="sr-only"
        aria-hidden="true"
      />

      {/* Trigger Button */}
      <button
        type="button"
        ref={triggerRef}
        id={selectId}
        aria-label={`${placeholder}: ${displayLabel}`}
        aria-controls={isOpen ? `${selectId}-options` : undefined}
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title={displayLabel}
        className={`min-h-11 w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg border text-left transition-colors bg-white ${
          isOpen ? 'border-indigo-800 ring-1 ring-indigo-800' : 'border-zinc-200 hover:border-zinc-300'
        } ${disabled ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed' : 'text-zinc-900'} ${buttonClassName}`}
      >
        <span className={`truncate flex-1 ${clearable && value ? 'pr-6' : ''} ${!value ? 'text-zinc-600 font-normal' : 'font-medium'}`}>
          {displayLabel}
        </span>

        <div className="flex items-center gap-1 shrink-0 text-zinc-400">
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180 text-zinc-700' : ''}`}
          />
        </div>
      </button>

      {clearable && value && !disabled && (
        <button type="button" aria-label={`Clear ${placeholder}`} onClick={handleClear}
          className="absolute right-8 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-zinc-600 hover:bg-zinc-100">
          <X className="size-3.5" />
        </button>
      )}

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-xl shadow-xl shadow-zinc-900/10 border border-zinc-200 overflow-hidden text-sm"
          >
            {/* Search Input Bar */}
            <div className="p-2 border-b border-zinc-100 bg-zinc-50/50">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 absolute left-2.5 text-zinc-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label={searchPlaceholder}
                  placeholder={searchPlaceholder}
                  className="w-full pl-8 pr-7 py-1.5 text-base sm:text-sm bg-white border border-zinc-200 rounded-md text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => { setSearchQuery(''); searchInputRef.current?.focus(); }}
                    className="absolute right-2 text-zinc-400 hover:text-zinc-600 p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Options List */}
            <div role="listbox" aria-label={placeholder} id={`${selectId}-options`} className="max-h-60 overflow-y-auto divide-y divide-zinc-100/60 overscroll-contain">
              {/* Optional 'All' item for filter pages */}
              {allOptionLabel && (
                <button
                  type="button"
                  role="option" aria-selected={!value}
                  onClick={() => handleSelect('')}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between min-h-10 hover:bg-indigo-50 focus-visible:bg-indigo-50 transition-colors ${
                    !value ? 'bg-indigo-50 font-medium text-indigo-900' : 'text-zinc-700'
                  }`}
                >
                  <span>{allOptionLabel}</span>
                  {!value && <Check className="w-3.5 h-3.5 text-zinc-900" />}
                </button>
              )}

              {/* Grouped Options */}
              {groups && groups.length > 0 && (
                <>
                  {filteredGroups.map((group) => (
                    <div key={group.label} className="py-1">
                      <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-50/80">
                        {group.label}
                      </div>
                      {group.options.map((opt) => {
                        const isSelected = value === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="option" aria-selected={isSelected}
                            onClick={() => handleSelect(opt.value)}
                            title={opt.label}
                            className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 min-h-10 hover:bg-indigo-50 focus-visible:bg-indigo-50 transition-colors ${
                              isSelected ? 'bg-indigo-50 font-medium text-indigo-900' : 'text-zinc-700'
                            }`}
                          >
                            <span className="truncate flex-1">{opt.label}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {opt.sublabel && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500">
                                  {opt.sublabel}
                                </span>
                              )}
                              {isSelected && <Check className="w-3.5 h-3.5 text-zinc-900" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </>
              )}

              {/* Flat Options */}
              {options && options.length > 0 && !groups && (
                <div className="py-1">
                  {filteredOptions.map((opt) => {
                    const isSelected = value === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option" aria-selected={isSelected}
                        onClick={() => handleSelect(opt.value)}
                        title={opt.label}
                        className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 min-h-10 hover:bg-indigo-50 focus-visible:bg-indigo-50 transition-colors ${
                          isSelected ? 'bg-indigo-50 font-medium text-indigo-900' : 'text-zinc-700'
                        }`}
                      >
                        <span className="truncate flex-1">{opt.label}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {opt.sublabel && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500">
                              {opt.sublabel}
                            </span>
                          )}
                          {isSelected && <Check className="w-3.5 h-3.5 text-zinc-900" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Empty Search State */}
              {totalResultsCount === 0 && (
                <div className="px-4 py-6 text-center text-zinc-400">
                  <p className="text-xs">No options found</p>
                  {searchQuery && (
                    <p className="text-[11px] text-zinc-400 mt-1">
                      No match for &quot;{searchQuery}&quot;
                    </p>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
