import { describe, expect, it, vi, afterEach } from 'vitest';
import { DEFAULT_CITY, loadWeather, searchCities } from './weather';

describe('weather functions', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns default city for empty search', async () => {
    const result = await searchCities('', 'test-key');

    expect(result).toEqual([DEFAULT_CITY]);
  });

  it('maps cities from geocoding response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [
        {
          name: 'Moscow',
          country: 'RU',
          state: 'Moscow',
          lat: 55.7558,
          lon: 37.6176,
        },
      ],
    } as Response);

    const result = await searchCities('Moscow', 'test-key');

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(result[0]).toEqual({
      name: 'Moscow',
      country: 'RU',
      state: 'Moscow',
      lat: 55.7558,
      lon: 37.6176,
    });
  });

  it('builds weather object from forecast and air pollution responses', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          city: { name: 'Novosibirsk', country: 'RU' },
          list: [
            {
              dt_txt: '2026-04-20 12:00:00',
              main: { temp: 11.4, feels_like: 9.2, humidity: 60 },
              weather: [{ description: 'ясно', icon: '01d' }],
              wind: { speed: 3.2 },
            },
            {
              dt_txt: '2026-04-21 12:00:00',
              main: { temp: 14.1, feels_like: 12.8, humidity: 55 },
              weather: [{ description: 'облачно', icon: '03d' }],
              wind: { speed: 2.8 },
            },
          ],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          list: [
            {
              main: { aqi: 2 },
              components: { pm2_5: 7.5, pm10: 11.2 },
            },
          ],
        }),
      } as Response);

    const result = await loadWeather(DEFAULT_CITY, 'test-key');

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(result.city).toBe('Novosibirsk');
    expect(result.country).toBe('RU');
    expect(result.temperature).toBe(11.4);
    expect(result.airQuality).toEqual({
      aqi: 2,
      pm2_5: 7.5,
      pm10: 11.2,
    });
    expect(result.forecast).toHaveLength(2);
    expect(result.forecast[0].description).toBe('ясно');
  });
});
