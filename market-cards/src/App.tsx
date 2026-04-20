import { useEffect, useState } from 'react';
import CityList from './components/CityList';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import { DEFAULT_CITY, getTheme, loadWeather, searchCities } from './weather';
import type { City, Weather } from './weather';
import './App.css';

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const REFRESH_INTERVAL = 3 * 60 * 60 * 1000;

function App() {
  const [searchValue, setSearchValue] = useState(DEFAULT_CITY.name);
  const [cities, setCities] = useState<City[]>([DEFAULT_CITY]);
  const [selectedCity, setSelectedCity] = useState<City>(DEFAULT_CITY);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [message, setMessage] = useState('Загрузка данных...');
  const [loading, setLoading] = useState(false);

  async function fetchWeather(city: City, text = 'Загружаем погоду...') {
    setLoading(true);
    setMessage(text);

    try {
      const data = await loadWeather(city, API_KEY);
      setWeather(data);
      setMessage('Данные обновлены.');
    } catch {
      setMessage('Не удалось загрузить данные.');
    } finally {
      setLoading(false);
    }
  }

  function selectCity(city: City) {
    setSelectedCity(city);
    setSearchValue(city.name);
  }

  async function handleSearch() {
    try {
      setLoading(true);
      setMessage('Ищем город...');

      const foundCities = await searchCities(searchValue, API_KEY);
      setCities(foundCities);

      if (foundCities.length === 0) {
        setMessage('Город не найден.');
        setLoading(false);
        return;
      }

      selectCity(foundCities[0]);
      setLoading(false);
    } catch {
      setMessage('Ошибка при поиске города.');
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchWeather(selectedCity);

    const timer = window.setInterval(() => {
      void fetchWeather(selectedCity);
    }, REFRESH_INTERVAL);

    return () => window.clearInterval(timer);
  }, [selectedCity]);

  return (
    <div className={`app ${weather ? getTheme(weather.icon) : 'theme-clouds'}`}>
      <main className="container">
        <section className="panel">
          <h1>Прогноз погоды</h1>
          <p>Поиск города, прогноз на несколько дней и данные о качестве воздуха.</p>
          <SearchBar
            value={searchValue}
            onChange={setSearchValue}
            onSubmit={handleSearch}
            disabled={loading}
          />
          <p className="status">{message}</p>
        </section>

        <CityList cities={cities} onSelect={selectCity} />

        {weather && <WeatherCard weather={weather} />}
      </main>
    </div>
  );
}

export default App;
