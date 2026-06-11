'use client';

import React, { useState, useRef, useEffect } from "react";
import { UseFormRegisterReturn, FieldError } from "react-hook-form";

interface CountrySelectProps {
  register?: UseFormRegisterReturn;
  error?: FieldError;
  className?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
}

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cambodia", "Cameroon",
  "Canada", "Cape Verde", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica",
  "Croatia", "Cuba", "Cyprus", "Czech Republic", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "East Timor", "Ecuador",
  "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Ethiopia", "Fiji", "Finland", "France", "Gabon",
  "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel",
  "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "North Korea", "South Korea",
  "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania",
  "Luxembourg", "Macedonia", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania",
  "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "Norway", "Oman",
  "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe",
  "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia",
  "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Swaziland", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan",
  "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City",
  "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

export default function CountrySelect({
  className = "",
  register,
  error,
  placeholder = "Select a country",
  value,
  onChange,
}: CountrySelectProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(value || "");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const marginRegex = /(m[xy]?-|mt-|mb-|ml-|mr-)\S+/g;
  const marginClasses = className.match(marginRegex)?.join(" ") || "";
  const remainingClassName = className.replace(marginRegex, "").trim();

  const filteredCountries = COUNTRIES.filter(country =>
    country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (value !== undefined) {
      setSelectedCountry(value);
    }
  }, [value]);

  const handleSelect = (country: string) => {
    setSelectedCountry(country);
    setSearchTerm("");
    setIsOpen(false);
    onChange?.(country);
    register?.onChange?.({
      target: { value: country, name: register.name },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchTerm(newValue);
    setIsOpen(true);

    // Clear selection when user starts typing
    if (selectedCountry && newValue !== selectedCountry) {
      setSelectedCountry("");
      onChange?.("");
      register?.onChange?.({
        target: { value: "", name: register.name },
      } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const handleInputFocus = () => {
    setIsFocused(true);
    setIsOpen(true);
  };

  const handleInputBlur = () => {
    setIsFocused(false);
  };

  const displayValue = selectedCountry || searchTerm;
  const showFocusGlow = isFocused && !error;

  return (
    <div className={`w-full ${marginClasses}`} ref={dropdownRef}>
      <div
        className="relative rounded-lg transition-all duration-200"
        style={{
          background: error
            ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(185, 28, 28, 0.1) 100%)'
            : showFocusGlow
              ? 'linear-gradient(135deg, rgba(162, 254, 0, 0.15) 0%, rgba(0, 139, 1, 0.1) 100%)'
              : 'transparent',
          padding: '1px',
          boxShadow: error
            ? '0px 0px 20px rgba(239, 68, 68, 0.2), 0px 0px 40px rgba(185, 28, 28, 0.1)'
            : showFocusGlow
              ? '0px 0px 20px rgba(162, 254, 0, 0.2), 0px 0px 40px rgba(0, 139, 1, 0.1)'
              : 'none',
        }}
      >
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            className={`w-full px-4 py-3 rounded-lg focus:outline-none font-space-grotesk text-sm placeholder:text-[#9CA3AF] text-white ${remainingClassName}`}
            style={{
              background: 'rgba(255, 255, 255, 0.11)',
              backdropFilter: 'blur(23px)',
              WebkitBackdropFilter: 'blur(23px)',
              boxShadow: isFocused
                ? 'inset 0px 2px 4px rgba(0, 0, 0, 0.15), inset 0px 1px 2px rgba(0, 0, 0, 0.1)'
                : 'inset 0px 2px 4px rgba(0, 0, 0, 0.1), inset 0px 1px 2px rgba(0, 0, 0, 0.06)',
              border: error
                ? '1px solid rgba(239, 68, 68, 0.6)'
                : isFocused
                  ? '1px solid rgba(162, 254, 0, 0.4)'
                  : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
              colorScheme: 'dark',
            }}
            value={displayValue}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            placeholder={placeholder}
            autoComplete="off"
          />
          <input
            type="hidden"
            {...register}
            value={selectedCountry}
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-gray-400"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        {isOpen && filteredCountries.length > 0 && (
          <div
            className="absolute z-50 w-full mt-1 rounded-lg overflow-hidden shadow-xl"
            style={{
              background: 'rgba(31, 41, 55, 0.95)',
              backdropFilter: 'blur(23px)',
              WebkitBackdropFilter: 'blur(23px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              maxHeight: '240px',
            }}
          >
            <div className="overflow-y-auto max-h-[240px] custom-scrollbar">
              {filteredCountries.map((country) => (
                <button
                  key={country}
                  type="button"
                  className="w-full px-4 py-2.5 text-left text-sm font-space-grotesk text-white hover:bg-white/10 transition-colors"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(country);
                  }}
                >
                  {country}
                </button>
              ))}
            </div>
          </div>
        )}

        {isOpen && filteredCountries.length === 0 && searchTerm && (
          <div
            className="absolute z-50 w-full mt-1 rounded-lg overflow-hidden shadow-xl"
            style={{
              background: 'rgba(31, 41, 55, 0.95)',
              backdropFilter: 'blur(23px)',
              WebkitBackdropFilter: 'blur(23px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div className="px-4 py-2.5 text-sm font-space-grotesk text-gray-400">
              No countries found
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="ml-1.5 mt-1.5 text-xs text-red-400 font-space-grotesk">{error.message}</p>
      )}

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(162, 254, 0, 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(162, 254, 0, 0.5);
        }
      `}</style>
    </div>
  );
}
