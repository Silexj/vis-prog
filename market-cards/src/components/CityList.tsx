import type { City } from '../weather';

type CityListProps = {
  cities: City[];
  onSelect: (city: City) => void;
};

function CityList({ cities, onSelect }: CityListProps) {
  if (cities.length === 0) {
    return <p className="panel">Города не найдены.</p>;
  }

  return (
    <div className="list">
      {cities.map((city) => (
        <button
          key={`${city.name}-${city.lat}-${city.lon}`}
          className="btn"
          type="button"
          onClick={() => onSelect(city)}
        >
          {city.name}, {city.country}
          {city.state ? `, ${city.state}` : ''}
        </button>
      ))}
    </div>
  );
}

export default CityList;
