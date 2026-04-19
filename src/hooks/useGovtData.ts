import { useState, useEffect } from 'react';
import { fetchMandiPrices, fetchLocalWeather, fetchSoilData } from '../services/govt';

export const useGovtData = (lat = 26.8222, lon = 75.8648) => {
  const [mandiPrices, setMandiPrices] = useState<any[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [soil, setSoil] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prices, weatherData, soilData] = await Promise.all([
          fetchMandiPrices(),
          fetchLocalWeather(lat, lon),
          fetchSoilData(lat, lon)
        ]);
        setMandiPrices(prices);
        setWeather(weatherData);
        setSoil(soilData);
      } catch (error) {
        console.error('Govt data fetch failed', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [lat, lon]);

  return { mandiPrices, weather, soil, loading };
};
