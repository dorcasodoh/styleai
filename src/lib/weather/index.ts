import type { WeatherData } from "@/types";

const OPENWEATHER_BASE = "https://api.openweathermap.org/data/2.5/weather";

export async function getWeather(
  lat: number,
  lon: number
): Promise<WeatherData> {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return getMockWeather();
  }

  const res = await fetch(
    `${OPENWEATHER_BASE}?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`,
    { next: { revalidate: 1800 } } // Cache for 30 minutes
  );

  if (!res.ok) throw new Error("Failed to fetch weather data");

  const data = await res.json();

  return {
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    condition: data.weather[0].main,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    wind: Math.round(data.wind.speed),
    humidity: data.main.humidity,
    rain: data.weather[0].main === "Rain" || data.weather[0].main === "Drizzle",
    city: data.name,
  };
}

export async function getWeatherByCity(city: string): Promise<WeatherData> {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return getMockWeather(city);
  }

  const res = await fetch(
    `${OPENWEATHER_BASE}?q=${encodeURIComponent(city)}&appid=${apiKey}&units=imperial`,
    { next: { revalidate: 1800 } }
  );

  if (!res.ok) throw new Error("Failed to fetch weather data");

  const data = await res.json();

  return {
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    condition: data.weather[0].main,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    wind: Math.round(data.wind.speed),
    humidity: data.main.humidity,
    rain: data.weather[0].main === "Rain" || data.weather[0].main === "Drizzle",
    city: data.name,
  };
}

function getMockWeather(city?: string): WeatherData {
  return {
    temp: 72,
    feelsLike: 70,
    condition: "Clear",
    description: "clear sky",
    icon: "01d",
    wind: 5,
    humidity: 45,
    rain: false,
    city: city || "New York",
  };
}

export function getWeatherRecommendation(weather: WeatherData): string {
  const tips: string[] = [];

  if (weather.temp < 40) {
    tips.push("Bundle up! Opt for heavy layers, a warm coat, and insulated accessories.");
  } else if (weather.temp < 55) {
    tips.push("Layer up with a medium jacket or sweater over your outfit.");
  } else if (weather.temp < 70) {
    tips.push("A light jacket or cardigan would be perfect for layering.");
  } else if (weather.temp < 85) {
    tips.push("Great weather for breathable fabrics — cotton and linen work well.");
  } else {
    tips.push("Stay cool with light, breathable fabrics. Avoid dark colors that absorb heat.");
  }

  if (weather.rain) {
    tips.push("Don't forget a waterproof layer and water-resistant footwear!");
  }

  if (weather.wind > 15) {
    tips.push("It's breezy — consider a windbreaker or fitted layers that won't flap.");
  }

  return tips.join(" ");
}
