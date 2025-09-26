'use client'

import { useState } from 'react'
import { Dialog, DialogPanel } from '@headlessui/react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'

const navigation = [
  { name: 'Home', href: '#' },
  { name: 'Forecast', href: '#' },
  { name: 'Map', href: '#' },
  { name: 'About', href: '#' },
]

function Hero() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [city, setCity] = useState('Delhi')
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const apiKey = 'b4f09260e6dce983cb289f926cc056a4'

  const getForecast = async () => {
    if (!city) return
    setLoading(true)
    setError('')
    setForecast([])

    try {
      // Fetch 5-day/3-hour forecast directly by city
      const resp = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}`
      )
      const data = await resp.json()

      if (!resp.ok) {
        setError(data.message || 'City not found')
        setLoading(false)
        return
      }

      // Group by date, pick one entry per day (12:00:00)
      const daily = {}
      data.list.forEach((item) => {
        const date = item.dt_txt.split(' ')[0]
        const time = item.dt_txt.split(' ')[1]
        if (time === '12:00:00') {
          daily[date] = item
        }
      })

      setForecast(Object.values(daily).slice(0, 5)) // 5 days
    } catch (err) {
      setError('Failed to fetch forecast')
    } finally {
      setLoading(false)
    }
  }

  const getWeatherIcon = (main) => {
    switch (main.toLowerCase()) {
      case 'clouds':
        return 'https://cdn-icons-png.flaticon.com/512/1163/1163624.png'
      case 'rain':
        return 'https://cdn-icons-png.flaticon.com/512/1163/1163657.png'
      case 'clear':
        return 'https://cdn-icons-png.flaticon.com/512/869/869869.png'
      case 'snow':
        return 'https://cdn-icons-png.flaticon.com/512/642/642102.png'
      default:
        return 'https://cdn-icons-png.flaticon.com/512/1163/1163624.png'
    }
  }

  return (
    <div className="bg-gradient-to-b from-blue-600 to-indigo-900 min-h-screen text-white">
      {/* Header */}
      <header className="absolute inset-x-0 top-0 z-50">
        <nav className="flex items-center justify-between p-6 lg:px-8">
          <div className="flex lg:flex-1">
            <a href="#" className="-m-1.5 p-1.5 text-xl font-bold">
              Weather App
            </a>
          </div>

          <div className="flex lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="-m-2.5 inline-flex items-center justify-center p-2.5 text-white"
            >
              <span className="sr-only">Open main menu</span>
              <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="hidden lg:flex lg:gap-x-12">
            {navigation.map((item) => (
              <a key={item.name} href={item.href} className="text-sm font-semibold hover:text-gray-200">
                {item.name}
              </a>
            ))}
          </div>
        </nav>

        <Dialog open={mobileMenuOpen} onClose={setMobileMenuOpen} className="lg:hidden">
          <div className="fixed inset-0 z-50" />
          <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full bg-blue-900 p-6 sm:max-w-sm">
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold">Weather App</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-2.5 text-white">
                <span className="sr-only">Close menu</span>
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 space-y-4">
              {navigation.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="block rounded-lg px-3 py-2 text-base font-semibold hover:bg-blue-800"
                >
                  {item.name}
                </a>
              ))}
            </div>
          </DialogPanel>
        </Dialog>
      </header>

      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center pt-32 px-6 lg:px-8">
        <h1 className="text-5xl sm:text-6xl font-bold mb-4">5-Day Weather Forecast</h1>
        <p className="text-lg sm:text-xl text-blue-200 mb-8 max-w-xl">
          Enter any city to see the 5-day weather forecast with icons and temperatures.
        </p>

        {/* City Input */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-md px-4 py-2 text-black w-64 sm:w-80"
          />
          <button
            onClick={getForecast}
            className="bg-yellow-400 text-black rounded-md px-6 py-2 font-semibold hover:bg-yellow-300"
          >
            Get Forecast
          </button>
        </div>

        {/* Loading/Error */}
        {loading && <div className="text-blue-100 mb-4">Loading...</div>}
        {error && <div className="text-red-400 mb-4">{error}</div>}

        {/* Forecast Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {forecast.map((day, idx) => {
            const date = new Date(day.dt * 1000)
            return (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-md rounded-xl p-4 flex flex-col items-center gap-2 text-white shadow-lg"
              >
                <div className="font-semibold">
                  {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
                <img
                  src={getWeatherIcon(day.weather[0].main)}
                  alt={day.weather[0].main}
                  className="w-12 h-12"
                />
                <div className="text-lg font-bold">{Math.round(day.main.temp - 273.15)}°C</div>
                <div className="capitalize">{day.weather[0].description}</div>
                <div className="text-sm">Min: {Math.round(day.main.temp_min - 273.15)}°C</div>
                <div className="text-sm">Max: {Math.round(day.main.temp_max - 273.15)}°C</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default Hero
