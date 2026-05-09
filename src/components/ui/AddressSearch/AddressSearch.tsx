
import { SearchBox } from '@mapbox/search-js-react';
import './AddressSearch.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

export interface AddressResult {
  fullAddress: string;
  streetNumber: string;
  streetName: string;
  suburb: string;
  city: string;
  postalCode: string;
  latitude: number;
  longitude: number;
}

interface AddressSearchProps {
  onSelect: (address: AddressResult) => void;
  placeholder?: string;
  defaultValue?: string;
}

export function AddressSearch({ onSelect, placeholder = "Enter your delivery address", defaultValue }: AddressSearchProps) {
  
  const handleRetrieve = (event: any) => {
    const feature = event.features[0];
    if (!feature) return;

    const props = feature.properties;
    const geometry = feature.geometry;

    const addressResult: AddressResult = {
      fullAddress: props.full_address || props.name || '',
      streetNumber: props.address_number || '',
      streetName: props.street || '',
      suburb: props.district || props.neighborhood || '',
      city: props.place || props.city || '',
      postalCode: props.postcode || '',
      latitude: geometry.coordinates[1],
      longitude: geometry.coordinates[0]
    };

    onSelect(addressResult);
  };

  return (
    <div className="address-search-container">
      <SearchBox
        accessToken={MAPBOX_TOKEN}
        placeholder={placeholder}
        onRetrieve={handleRetrieve}
        value={defaultValue}
        options={{
            language: 'en',
            country: 'ZA', // Centered on South Africa for Mr D context
        }}
        theme={{
          variables: {
            fontFamily: 'inherit',
            unit: '16px',
            padding: '1em',
            boxShadow: 'none',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            colorBackground: '#ffffff',
            colorText: '#111827'
          }
        }}
      />
    </div>
  );
}
