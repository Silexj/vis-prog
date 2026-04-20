import type { Weather } from '../weather';

type WeatherCardProps = {
  weather: Weather;
};

function WeatherCard({ weather }: WeatherCardProps) {
  function iconUrl(icon: string) {
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
  }

  function temp(value: number) {
    return `${Math.round(value)}°C`;
  }

  function aqiText(aqi: number) {
    if (aqi === 1) return 'Отлично';
    if (aqi === 2) return 'Хорошо';
    if (aqi === 3) return 'Средне';
    if (aqi === 4) return 'Плохо';
    return 'Очень плохо';
  }

  return (
    <>
      <section className="panel weather">
        <div>
          <h2>
            {weather.city}, {weather.country}
          </h2>
          <p>{weather.description}</p>
          <p className="big-text">{temp(weather.temperature)}</p>
        </div>

        <img className="weather-icon" src={iconUrl(weather.icon)} alt={weather.description} />

        <ul className="details">
          <li>Ощущается как: {temp(weather.feelsLike)}</li>
          <li>Влажность: {weather.humidity}%</li>
          <li>Ветер: {weather.windSpeed} м/с</li>
          <li>Обновлено: {new Date(weather.updatedAt).toLocaleString('ru-RU')}</li>
        </ul>
      </section>

      <section className="panel">
        <h2>Прогноз на несколько дней</h2>
        <div className="grid">
          {weather.forecast.map((item) => (
            <div key={`${item.date}-${item.time}`} className="card">
              <p>{item.date}</p>
              <p>{item.time}</p>
              <img src={iconUrl(item.icon)} alt={item.description} />
              <p className="value">{temp(item.temp)}</p>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Качество воздуха</h2>
        <div className="grid">
          <div className="card">
            <p>AQI: {weather.airQuality.aqi}</p>
            <p>{aqiText(weather.airQuality.aqi)}</p>
          </div>
          <div className="card">PM2.5: {weather.airQuality.pm2_5.toFixed(1)}</div>
          <div className="card">PM10: {weather.airQuality.pm10.toFixed(1)}</div>
        </div>
      </section>
    </>
  );
}

export default WeatherCard;
