export const DEFAULT_CITY = {
  name: 'Novosibirsk',
  country: 'RU',
  lat: 55.0415,
  lon: 82.9346,
};

export type City = {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
};

export type Weather = {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  updatedAt: string;
  forecast: Array<{
    date: string;
    time: string;
    temp: number;
    description: string;
    icon: string;
  }>;
  airQuality: {
    aqi: number;
    pm2_5: number;
    pm10: number;
  };
};

export function getTheme(icon: string) {
  if (icon.includes('01')) return 'theme-clear';
  if (icon.includes('09') || icon.includes('10') || icon.includes('11')) return 'theme-rain';
  if (icon.includes('13')) return 'theme-snow';
  return 'theme-clouds';
}

async function requestJson(url: string) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Ошибка OpenWeather: ${response.status}`);
  }

  return response.json();
}

function makeForecast(list: Array<any>): Weather['forecast'] {
  const result: Weather['forecast'] = [];
  const usedDates = new Set<string>();

  for (const item of list) {
    const dateKey = item.dt_txt.slice(0, 10);

    if (!usedDates.has(dateKey) && item.dt_txt.includes('12:00:00')) {
      const date = new Date(item.dt_txt);

      result.push({
        date: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
        time: date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        temp: item.main.temp,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
      });

      usedDates.add(dateKey);
    }

    if (result.length === 5) {
      break;
    }
  }

  return result;
}

export async function searchCities(cityName: string, apiKey: string): Promise<City[]> {
  if (!cityName.trim()) {
    return [DEFAULT_CITY];
  }

  const url =
    `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(cityName)}` +
    `&limit=5&appid=${apiKey}`;

  const data = await requestJson(url);

  return data.map((item: any) => ({
    name: item.name,
    country: item.country,
    state: item.state,
    lat: item.lat,
    lon: item.lon,
  }));
}

export async function loadWeather(city: City, apiKey: string): Promise<Weather> {
  const forecastUrl =
    `https://api.openweathermap.org/data/2.5/forecast?lat=${city.lat}&lon=${city.lon}` +
    `&appid=${apiKey}&units=metric&lang=ru`;
  const airUrl =
    `https://api.openweathermap.org/data/2.5/air_pollution?lat=${city.lat}&lon=${city.lon}` +
    `&appid=${apiKey}`;

  const [forecastData, airData] = await Promise.all([
    requestJson(forecastUrl),
    requestJson(airUrl),
  ]);

  const current = forecastData.list[0];
  const air = airData.list[0];

  return {
    city: forecastData.city.name,
    country: forecastData.city.country,
    temperature: current.main.temp,
    feelsLike: current.main.feels_like,
    description: current.weather[0].description,
    icon: current.weather[0].icon,
    humidity: current.main.humidity,
    windSpeed: current.wind.speed,
    updatedAt: new Date().toISOString(),
    forecast: makeForecast(forecastData.list),
    airQuality: {
      aqi: air.main.aqi,
      pm2_5: air.components.pm2_5,
      pm10: air.components.pm10,
    },
  };
}
