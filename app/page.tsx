"use client";

import { useState, useEffect, KeyboardEvent, JSX } from "react";

// Define types for weather data
interface WeatherData {
  name: string;
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    temp_min: number;
    temp_max: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  visibility: number;
}

// Define theme colors type
interface ThemeColors {
  bg: string;
  card: string;
  text: string;
  textSecondary: string;
  input: string;
  inputText: string;
  placeholder: string;
  button: string;
}

export default function Home() {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  // Load recent searches from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("recentSearches");
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse recent searches", e);
      }
    }
  }, []);

  // Track mouse position for parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const getWeatherIcon = (condition: string): JSX.Element => {
    const iconClass = "text-6xl mx-auto mb-2 animate-float";

    if (condition.includes("clear")) return <div className={`${iconClass} animate-spin-slow`}>☀️</div>;
    if (condition.includes("cloud")) return <div className={`${iconClass} animate-float`}>☁️</div>;
    if (condition.includes("rain")) return <div className={`${iconClass} animate-bounce-gentle`}>🌧️</div>;
    if (condition.includes("snow")) return <div className={`${iconClass} animate-spin-slow`}>❄️</div>;
    if (condition.includes("thunder")) return <div className={`${iconClass} animate-pulse-fast`}>⛈️</div>;
    if (condition.includes("fog") || condition.includes("mist")) return <div className={`${iconClass} animate-pulse`}>🌫️</div>;
    return <div className={`${iconClass} animate-spin-slow`}>☀️</div>;
  };

  const getThemeColors = (): ThemeColors => {
    if (theme === "dark") {
      return {
        bg: "bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900",
        card: "bg-gray-800/90 backdrop-blur-lg border border-gray-700",
        text: "text-white",
        textSecondary: "text-gray-300",
        input: "bg-gray-700/50 border-gray-600 backdrop-blur-sm",
        inputText: "text-white",
        placeholder: "placeholder-gray-400",
        button: "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
      };
    }
    return {
      bg: "bg-gradient-to-br from-blue-400 via-indigo-400 to-purple-400 animate-gradient",
      card: "bg-white/90 backdrop-blur-lg border border-white/20",
      text: "text-gray-700",
      textSecondary: "text-gray-600",
      input: "bg-white/50 border-white/30 backdrop-blur-sm",
      inputText: "text-gray-900",
      placeholder: "placeholder-gray-500",
      button: "bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
    };
  };

  const getWeatherBackground = (): string => {
    if (!weather?.weather) return "";

    const condition = weather.weather[0].main.toLowerCase();
    if (condition.includes("clear")) return "bg-gradient-to-br from-yellow-300 via-orange-300 to-red-300 animate-gradient";
    if (condition.includes("cloud")) return "bg-gradient-to-br from-gray-300 via-gray-400 to-gray-500 animate-gradient";
    if (condition.includes("rain")) return "bg-gradient-to-br from-blue-300 via-blue-400 to-blue-500 animate-gradient";
    if (condition.includes("snow")) return "bg-gradient-to-br from-blue-100 via-gray-100 to-blue-200 animate-gradient";
    if (condition.includes("thunder")) return "bg-gradient-to-br from-purple-400 via-gray-500 to-purple-600 animate-gradient";
    return "bg-gradient-to-br from-yellow-300 via-orange-300 to-red-300 animate-gradient";
  };

  const convertTemp = (temp: number): number => {
    if (unit === "C") return Math.round(temp);
    return Math.round((temp * 9 / 5) + 32);
  };

  const getWeatherData = async (searchCity: string): Promise<void> => {
    if (!searchCity.trim()) {
      setError("Please enter a city name");
      return;
    }

    setLoading(true);
    setError("");

    const apiKey = "a48ca595aa8b767e0d8487851ceba289";

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(searchCity)}&appid=${apiKey}&units=metric`
      );

      if (!res.ok) {
        throw new Error("City not found");
      }

      const data: WeatherData = await res.json();
      setWeather(data);

      // Update recent searches
      const updatedSearches = [searchCity, ...recentSearches.filter(s => s !== searchCity)].slice(0, 5);
      setRecentSearches(updatedSearches);
      localStorage.setItem("recentSearches", JSON.stringify(updatedSearches));

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch weather data");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") {
      getWeatherData(city);
    }
  };

  const getUserLocation = (): void => {
    setLoading(true);
    setError("");

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const apiKey = "a48ca595aa8b767e0d8487851ceba289";

          const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
          );

          const data: WeatherData = await res.json();
          setWeather(data);
          setCity(data.name);

        } catch (err) {
          setError("Failed to get weather for your location");
        } finally {
          setLoading(false);
        }
      }, () => {
        setError("Please enable location access");
        setLoading(false);
      });
    } else {
      setError("Geolocation not supported");
      setLoading(false);
    }
  };

  const colors = getThemeColors();
  const weatherBg = getWeatherBackground();


  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Calculate parallax effect
  const parallaxX =
    windowSize.width ? (mousePosition.x / windowSize.width - 0.5) * 20 : 0;

  const parallaxY =
    windowSize.height ? (mousePosition.y / windowSize.height - 0.5) * 20 : 0;

  return (
    <main
      className={`min-h-screen flex items-center justify-center transition-all duration-1000 ${colors.bg} relative overflow-hidden`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating particles */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl animate-float-slow"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl animate-float-delayed"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow"></div>

        {/* Moving gradient orbs */}
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl animate-orbit"></div>
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-gradient-to-r from-pink-500/20 to-orange-500/20 rounded-full blur-3xl animate-orbit-reverse"></div>
      </div>

      {/* Theme Toggle with animation */}
      <button
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        className="absolute top-4 right-4 p-3 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/30 transition-all transform hover:scale-110 hover:rotate-12 z-10"
        aria-label="Toggle theme"
      >
        <span className="text-2xl animate-spin-slow">{theme === "light" ? "🌙" : "☀️"}</span>
      </button>

      {/* Main Card with Parallax Effect */}
      <div
        className={`${colors.card} p-8 rounded-3xl shadow-2xl w-[420px] transform transition-all duration-500 hover:scale-105 hover:shadow-3xl ${weatherBg} relative overflow-hidden backdrop-blur-lg border border-white/30`}
        style={{
          transform: isHovering ? `perspective(1000px) rotateX(${parallaxY * 0.5}deg) rotateY(${parallaxX * 0.5}deg)` : 'none',
          transition: 'transform 0.3s ease-out'
        }}
      >
        {/* Card Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-shimmer"></div>

        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>

        <h1 className={`text-5xl font-bold mb-6 ${colors.text} flex items-center justify-center gap-3 relative z-10`}>
          <span className="text-6xl animate-float">🌤️</span>
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent animate-gradient-x">
            Weather
          </span>
          <span className="text-blue-500">App</span>
        </h1>

        {/* Search Section with animation */}
        <div className="relative z-10">
          <div className="relative group">
            <input
              type="text"
              placeholder="Enter city name..."
              className={`border p-4 rounded-xl w-full mb-3 pr-12 focus:outline-none focus:ring-4 focus:ring-blue-400/50 transition-all duration-300 ${colors.input} ${colors.inputText} ${colors.placeholder} group-hover:shadow-lg`}
              value={city}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCity(e.target.value)}
              onKeyPress={handleKeyPress}
            />

            <button
              onClick={() => getWeatherData(city)}
              disabled={loading}
              className="absolute right-4 top-4 text-gray-400 hover:text-blue-500 transition-all transform hover:scale-125 hover:rotate-12"
              aria-label="Search"
            >
              <span className="text-xl">🔍</span>
            </button>

            {/* Input glow effect */}
            <div className="absolute inset-0 -z-10 bg-blue-500/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>

          {/* Action Buttons with animations */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={getUserLocation}
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all transform hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
            >
              <span className="group-hover:animate-bounce">📍</span>
              My Location
            </button>

            <button
              onClick={() => setUnit(unit === "C" ? "F" : "C")}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-105 hover:shadow-lg group"
              aria-label="Toggle temperature unit"
            >
              <span className="group-hover:animate-spin inline-block">°{unit === "C" ? "F" : "C"}</span>
            </button>
          </div>
        </div>

        {/* Recent Searches with animations */}
        {recentSearches.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2 z-10 relative">
            {recentSearches.map((search, index) => (
              <button
                key={search}
                onClick={() => {
                  setCity(search);
                  getWeatherData(search);
                }}
                className="bg-gray-200/80 dark:bg-gray-700/80 text-sm px-3 py-1 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-all transform hover:scale-110 hover:shadow-md flex items-center gap-1 text-gray-900 dark:text-white backdrop-blur-sm animate-slideIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <span>📍</span>
                {search}
              </button>
            ))}
          </div>
        )}

        {/* Loading State with animation */}
        {loading && (
          <div className="mt-6 flex justify-center z-10 relative">
            <div className="relative">
              <div className="animate-spin text-5xl">🌀</div>
              <div className="absolute inset-0 animate-ping text-5xl opacity-20">🌀</div>
            </div>
          </div>
        )}

        {/* Error Message with animation */}
        {error && (
          <div className="mt-4 p-4 bg-red-100/90 backdrop-blur-sm text-red-700 rounded-xl border border-red-300 animate-shake z-10 relative">
            {error}
          </div>
        )}

        {/* Weather Display */}
        {weather && weather.main && !loading && (
          <div className="mt-6 space-y-4 animate-slideUp z-10 relative">

            {/* Main Weather Info */}
            <div className="text-center group">
              <div className="transform group-hover:scale-110 transition-transform duration-500">
                {getWeatherIcon(weather.weather[0].description)}
              </div>

              <h2 className={`text-3xl font-semibold ${colors.text} flex items-center justify-center gap-2 animate-slideIn`}>
                {weather.name}
                <span className="text-sm bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full animate-pulse">
                  {weather.sys.country}
                </span>
              </h2>

              <p className={`text-7xl font-bold mt-4 ${colors.text} animate-pulse-slow group-hover:scale-110 transition-transform duration-500`}>
                {convertTemp(weather.main.temp)}°{unit}
              </p>

              <p className={`text-xl ${colors.textSecondary} capitalize mt-2 animate-slideIn`}>
                {weather.weather[0].description}
              </p>

              <p className={`${colors.textSecondary} text-sm mt-1`}>
                Feels like {convertTemp(weather.main.feels_like)}°{unit}
              </p>
            </div>

            {/* Weather Details Grid with staggered animations */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              {[
                { icon: "💧", label: "Humidity", value: `${weather.main.humidity}%` },
                { icon: "💨", label: "Wind", value: `${weather.wind.speed} m/s` },
                { icon: "📉", label: "Min Temp", value: `${convertTemp(weather.main.temp_min)}°${unit}` },
                { icon: "📈", label: "Max Temp", value: `${convertTemp(weather.main.temp_max)}°${unit}` }
              ].map((item, index) => (
                <div
                  key={item.label}
                  className={`${colors.card} p-3 rounded-xl shadow-md flex items-center gap-2 ${colors.text} transform hover:scale-105 transition-all duration-300 hover:shadow-xl animate-slideIn`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <span className="text-3xl animate-float">{item.icon}</span>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                    <p className="font-semibold">{item.value}</p>
                  </div>
                </div>
              ))}

              {/* Sunrise/Sunset with special animation */}
              <div className={`${colors.card} p-3 rounded-xl shadow-md col-span-2 flex justify-between ${colors.text} transform hover:scale-105 transition-all duration-300 hover:shadow-xl animate-slideIn`}
                style={{ animationDelay: '0.4s' }}>
                <div className="flex items-center gap-2 group">
                  <span className="text-2xl group-hover:animate-spin-slow">🌅</span>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Sunrise</p>
                    <p className="font-semibold">
                      {new Date(weather.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 group">
                  <span className="text-2xl group-hover:animate-spin-slow">🌇</span>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Sunset</p>
                    <p className="font-semibold">
                      {new Date(weather.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Pressure and Visibility */}
              <div className={`${colors.card} p-3 rounded-xl shadow-md col-span-2 grid grid-cols-2 gap-2 ${colors.text} transform hover:scale-105 transition-all duration-300 hover:shadow-xl animate-slideIn`}
                style={{ animationDelay: '0.5s' }}>
                <div className="text-center group">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Pressure</p>
                  <p className="font-semibold text-lg group-hover:scale-110 transition-transform">{weather.main.pressure} hPa</p>
                </div>
                <div className="text-center group">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Visibility</p>
                  <p className="font-semibold text-lg group-hover:scale-110 transition-transform">{(weather.visibility / 1000).toFixed(1)} km</p>
                </div>
              </div>
            </div>

            {/* Refresh Button with animation */}
            <button
              onClick={() => getWeatherData(city)}
              className="w-full mt-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-4 py-3 rounded-xl hover:from-blue-600 hover:to-indigo-600 transition-all transform hover:scale-105 hover:shadow-xl flex items-center justify-center gap-2 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              <span className={loading ? "animate-spin" : "group-hover:animate-spin"}>🔄</span>
              Refresh
            </button>

          </div>
        )}

        {/* Empty State with animation */}
        {!weather && !loading && !error && (
          <div className={`mt-8 text-center ${colors.textSecondary} relative z-10`}>
            <div className="text-8xl mx-auto text-gray-400 animate-bounce-gentle">🌤️</div>
            <p className="animate-pulse">Enter a city to get weather information</p>
            <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/5 rounded-full blur-3xl -z-10"></div>
          </div>
        )}

      </div>
    </main>
  );
}