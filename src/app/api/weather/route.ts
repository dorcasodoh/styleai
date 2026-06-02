import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { getWeather, getWeatherByCity, getWeatherRecommendation } from "@/lib/weather";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const city = url.searchParams.get("city");
    const latStr = url.searchParams.get("lat");
    const lonStr = url.searchParams.get("lon");

    let weatherData = null;

    if (city) {
      weatherData = await getWeatherByCity(city);
    } else if (latStr && lonStr) {
      const lat = parseFloat(latStr);
      const lon = parseFloat(lonStr);
      if (!isNaN(lat) && !isNaN(lon)) {
        weatherData = await getWeather(lat, lon);
      }
    }

    if (!weatherData) {
      // Fallback using user's location if available
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { location: true },
      });
      weatherData = await getWeatherByCity(user?.location || "New York");
    }

    const recommendation = getWeatherRecommendation(weatherData);

    return NextResponse.json({
      weather: weatherData,
      recommendation,
    });
  } catch (error) {
    console.error("Weather API error:", error);
    return NextResponse.json({ error: "Failed to fetch weather" }, { status: 500 });
  }
}

