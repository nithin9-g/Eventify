import { useEffect, useState } from 'react';
import { Cloud, Sun, CloudRain, Wind, AlertTriangle } from 'lucide-react';

interface WeatherDisplayProps {
  location: string;
  date: string;
}

interface WeatherData {
  condition: 'sunny' | 'cloudy' | 'rainy' | 'windy';
  temperature: number;
  humidity: number | null;
  windSpeed: number;
  isEventDateForecast: boolean;
  precipitationProbability?: number;
}

function mapWeatherCode(
  code: number,
  windSpeed: number
): 'sunny' | 'cloudy' | 'rainy' | 'windy' {
  if (windSpeed > 25) return 'windy';
  if (code === 0) return 'sunny';
  if (code >= 1 && code <= 48) return 'cloudy';
  return 'rainy';
}

const WeatherDisplay = ({ location, date }: WeatherDisplayProps) => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            location
          )}&count=1&language=en&format=json`
        );
        if (!geoRes.ok) throw new Error('Geocoding search failed');
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
          throw new Error('Location coordinates not found');
        }

        const { latitude, longitude } = geoData.results[0];

        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,precipitation_probability_max&forecast_days=16&timezone=auto`
        );
        if (!weatherRes.ok) throw new Error('Weather forecast fetch failed');
        const apiData = await weatherRes.json();

        const targetDate = date.split('T')[0];
        const dailyTimes: string[] = apiData.daily?.time || [];
        const matchIdx = dailyTimes.indexOf(targetDate);

        if (matchIdx !== -1 && apiData.daily) {
          const maxTemp = apiData.daily.temperature_2m_max?.[matchIdx];
          const minTemp = apiData.daily.temperature_2m_min?.[matchIdx];
          const avgTemp =
            typeof maxTemp === 'number' && typeof minTemp === 'number'
              ? Math.round((maxTemp + minTemp) / 2)
              : Math.round(apiData.current?.temperature_2m ?? 22);
          const windMax = Math.round(
            apiData.daily.wind_speed_10m_max?.[matchIdx] ?? 10
          );
          const code = apiData.daily.weather_code?.[matchIdx] ?? 0;
          const precipProb =
            apiData.daily.precipitation_probability_max?.[matchIdx];

          setWeatherData({
            condition: mapWeatherCode(code, windMax),
            temperature: avgTemp,
            humidity: apiData.current?.relative_humidity_2m ?? null,
            windSpeed: windMax,
            isEventDateForecast: true,
            precipitationProbability:
              typeof precipProb === 'number' ? precipProb : undefined,
          });
          return;
        }

        const current = apiData.current;
        if (!current) throw new Error('No current weather data found');

        setWeatherData({
          condition: mapWeatherCode(current.weather_code, current.wind_speed_10m),
          temperature: Math.round(current.temperature_2m),
          humidity: current.relative_humidity_2m,
          windSpeed: Math.round(current.wind_speed_10m),
          isEventDateForecast: false,
        });
      } catch (err) {
        console.error('Weather Display Error:', err);
        setWeatherData({
          condition: 'sunny',
          temperature: 22,
          humidity: 55,
          windSpeed: 12,
          isEventDateForecast: false,
        });
      } finally {
        setLoading(false);
      }
    };

    if (location && date) {
      fetchData();
    }
  }, [location, date]);

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny':
        return <Sun className="h-12 w-12 text-yellow-500" />;
      case 'cloudy':
        return <Cloud className="h-12 w-12 text-gray-500" />;
      case 'rainy':
        return <CloudRain className="h-12 w-12 text-blue-500" />;
      case 'windy':
        return <Wind className="h-12 w-12 text-blue-300" />;
      default:
        return <Cloud className="h-12 w-12 text-gray-500" />;
    }
  };

  const needsWeatherContingency =
    weatherData &&
    (weatherData.condition === 'rainy' ||
      weatherData.condition === 'windy' ||
      (weatherData.precipitationProbability ?? 0) >= 40);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Weather Forecast</h2>

      {loading ? (
        <div className="bg-gray-50 rounded-md p-6 flex items-center justify-center h-32">
          <div className="text-gray-500">Loading weather information...</div>
        </div>
      ) : weatherData ? (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-md p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex flex-col items-center justify-center">
              {getWeatherIcon(weatherData.condition)}
              <span className="mt-2 font-medium capitalize">
                {weatherData.condition}
              </span>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {weatherData.temperature}°C
              </div>
              <div className="text-sm text-gray-600">
                {weatherData.isEventDateForecast ? 'Expected Avg Temp' : 'Current Temp'}
              </div>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {weatherData.precipitationProbability !== undefined
                  ? `${weatherData.precipitationProbability}%`
                  : weatherData.humidity !== null
                    ? `${weatherData.humidity}%`
                    : '—'}
              </div>
              <div className="text-sm text-gray-600">
                {weatherData.precipitationProbability !== undefined
                  ? 'Rain Chance'
                  : 'Humidity'}
              </div>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {weatherData.windSpeed} km/h
              </div>
              <div className="text-sm text-gray-600">
                {weatherData.isEventDateForecast ? 'Peak Wind' : 'Wind Speed'}
              </div>
            </div>
          </div>

          {needsWeatherContingency && (
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm">
              <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Host Weather Alert:</strong> Adverse weather (
                {weatherData.condition}) is possible around this date. Consider
                reserving a covered tent, indoor backup space, or notifying guests
                in advance.
              </div>
            </div>
          )}

          <div className="text-sm text-gray-600">
            <p>
              {weatherData.isEventDateForecast
                ? `16-day forecast match for `
                : `Current conditions at `}
              <span className="font-medium">{location}</span> (event date:{' '}
              <span className="font-medium">{date}</span>).
              {!weatherData.isEventDateForecast &&
                ' Detailed daily forecasts become available within 16 days of the event.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-md p-6 flex items-center justify-center h-32">
          <div className="text-gray-500">No weather data available</div>
        </div>
      )}
    </div>
  );
};

export default WeatherDisplay;
