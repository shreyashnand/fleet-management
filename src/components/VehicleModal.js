import React, { useEffect, useState } from 'react';
import {
  addWebSocketListener,
  removeWebSocketListener,
} from '../services/websocket';
import { fetchVehicle } from '../services/api';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';

export default function VehicleModal({ vehicleId, onClose, showToast }) {
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!vehicleId) return;
    setLoading(true);
    setError(null);
    setVehicle(null);
    let timeoutId;
    function fetchAndSet() {
      fetchVehicle(vehicleId)
        .then(res => {
          setVehicle(res.data || res);
          setLoading(false);
        })
        .catch(err => {
          setError('Failed to load vehicle data');
          setLoading(false);
          if (showToast)
            showToast(err.message || 'Failed to load vehicle data', 'error');
        });
    }
    fetchAndSet();
    // Poll every 3 minutes
    timeoutId = setInterval(fetchAndSet, 180000);

    const wsListener = update => {
      if (update.id === vehicleId) {
        setVehicle(prev => ({ ...prev, ...update }));
      }
    };
    addWebSocketListener(wsListener);

    return () => {
      clearInterval(timeoutId);
      removeWebSocketListener(wsListener);
    };
  }, [vehicleId]);

  if (!vehicleId) return null;
  if (loading) {
    return (
      <Dialog open={!!vehicleId} onClose={onClose} maxWidth="sm" fullWidth>
        <div className="p-6">Loading...</div>
      </Dialog>
    );
  }
  if (error) {
    return (
      <Dialog open={!!vehicleId} onClose={onClose} maxWidth="sm" fullWidth>
        <div className="p-6 text-red-600">{error}</div>
      </Dialog>
    );
  }
  if (!vehicle) return null;

  const vehicleCode =
    vehicle.vehicleNumber ||
    vehicle.vehicleCode ||
    vehicle.code ||
    vehicle.id ||
    '-';
  const driver = vehicle.driver || vehicle.name || vehicle.driverName || '-';
  const phone = vehicle.phone || vehicle.driverPhone || vehicle.contact || '-';
  let location =
    vehicle.location || vehicle.currentLocation || vehicle.position || '-';
  if (location && typeof location === 'object') {
    if (location.lat !== undefined && location.lng !== undefined) {
      const lat = Number(location.lat).toFixed(2);
      const lng = Number(location.lng).toFixed(2);
      location = `${lat}, ${lng}`;
    } else {
      location = JSON.stringify(location);
    }
  }
  const destination = vehicle.destination || vehicle.dest || '-';
  const status = vehicle.status || '-';
  const speed = vehicle.speed || 0;
  const batteryLevel = vehicle.batteryLevel ?? vehicle.battery ?? 20;
  const fuelLevel = vehicle.fuelLevel ?? vehicle.fuel ?? 44;
  const lastUpdated =
    vehicle.lastUpdated || vehicle.updatedAt || vehicle.lastUpdate || null;

  function getStatusPill(status) {
    const normalized = (status || '')
      .toString()
      .trim()
      .toUpperCase()
      .replace(/-/g, ' ');
    if (normalized === 'DELIVERED')
      return (
        <span className="bg-gray-200 text-green-700 px-2 py-0.5 rounded text-xs font-bold uppercase">
          DELIVERED
        </span>
      );
    if (normalized === 'IDLE')
      return (
        <span className="bg-gray-200 text-gray-800 px-2 py-0.5 rounded text-xs font-bold uppercase">
          IDLE
        </span>
      );
    if (normalized === 'EN ROUTE' || normalized === 'ENROUTE')
      return (
        <span className="bg-gray-200 text-blue-700 px-2 py-0.5 rounded text-xs font-bold uppercase">
          EN ROUTE
        </span>
      );
    return (
      <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-xs font-bold uppercase">
        {(status || '').toString().toUpperCase()}
      </span>
    );
  }

  function ProgressBar({ value, color }) {
    return (
      <div className="w-full h-2 bg-gray-200 rounded">
        <div
          className={`h-2 rounded ${color}`}
          style={{ width: `${value}%` }}
        ></div>
      </div>
    );
  }

  return (
    <Dialog open={!!vehicleId} onClose={onClose} maxWidth="sm" fullWidth>
      <div
        className="relative p-6"
        style={{ maxHeight: '90vh', overflow: 'visible' }}
      >
        <div className="flex justify-end">
          <IconButton
            onClick={onClose}
            className="!absolute top-2 right-2 z-10"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5 text-gray-500"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </IconButton>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <svg
            className="w-6 h-6 text-blue-700"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <rect x="3" y="11" width="18" height="6" rx="2" />
            <path d="M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2" />
            <circle cx="7.5" cy="16.5" r="1.5" />
            <circle cx="16.5" cy="16.5" r="1.5" />
          </svg>
          <span className="font-bold text-lg text-blue-900">{vehicleCode}</span>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <svg
            className="w-5 h-5 text-gray-500"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 8-4 8-4s8 0 8 4" />
          </svg>
          <span className="text-sm text-gray-700 font-medium">{driver}</span>
          <span>{getStatusPill(status)}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4 mt-8">
          <div className="bg-gray-50 capitalize rounded-lg p-3 flex flex-col gap-1 border-l-4 border-green-400">
            <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
              <svg
                className="w-4 h-4 text-green-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="10" />
              </svg>
              STATUS
            </span>
            {getStatusPill(status)}
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col gap-1 border-l-4 border-blue-400">
            <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
              <svg
                className="w-4 h-4 text-blue-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M4 12h16M4 12a8 8 0 018-8v0a8 8 0 018 8" />
              </svg>
              CURRENT SPEED
            </span>
            <span className="font-semibold text-gray-700">
              {speed ? `${speed} mph` : '0 mph'}
            </span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col gap-1 border-l-4 border-blue-400">
            <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
              <svg
                className="w-4 h-4 text-blue-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
              DRIVER
            </span>
            <span className="font-semibold text-gray-700">{driver}</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col gap-1 border-l-4 border-blue-400">
            <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
              <svg
                className="w-4 h-4 text-blue-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M22 16.92V19a2 2 0 01-2 2A19.72 19.72 0 013 5a2 2 0 012-2h2.09a2 2 0 012 1.72c.13.81.36 1.6.7 2.34a2 2 0 01-.45 2.11l-.27.27a16 16 0 006.29 6.29l.27-.27a2 2 0 012.11-.45c.74.34 1.53.57 2.34.7A2 2 0 0121 16.91z" />
              </svg>
              PHONE
            </span>
            <span className="font-semibold text-gray-700">{phone}</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col gap-1 border-l-4 border-blue-400">
            <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
              <svg
                className="w-4 h-4 text-blue-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 119.5 9 2.5 2.5 0 0112 11.5z" />
              </svg>
              DESTINATION
            </span>
            <span className="font-semibold text-gray-700">{destination}</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col gap-1 border-l-4 border-blue-400">
            <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
              <svg
                className="w-4 h-4 text-blue-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 119.5 9 2.5 2.5 0 0112 11.5z" />
              </svg>
              LOCATION
            </span>
            <span className="font-semibold text-gray-700">{location}</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col gap-1 border-l-4 border-red-400">
            <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
              <svg
                className="w-4 h-4 text-red-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <rect x="2" y="7" width="20" height="10" rx="3" />
                <rect x="22" y="10" width="2" height="4" rx="1" />
              </svg>
              BATTERY LEVEL
            </span>
            <span className="font-semibold text-red-600">{batteryLevel}%</span>
            <ProgressBar value={batteryLevel} color="bg-red-400" />
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col gap-1 border-l-4 border-yellow-400">
            <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
              <svg
                className="w-4 h-4 text-yellow-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <rect x="2" y="7" width="20" height="10" rx="3" />
                <rect x="22" y="10" width="2" height="4" rx="1" />
              </svg>
              FUEL LEVEL
            </span>
            <span className="font-semibold text-yellow-600">{fuelLevel}%</span>
            <ProgressBar value={fuelLevel} color="bg-yellow-400" />
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 flex flex-col gap-1 border-l-4 border-blue-400">
          <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
            <svg
              className="w-4 h-4 text-blue-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M12 8v4l3 3" />
            </svg>
            LAST UPDATED
          </span>
          <span className="font-semibold text-gray-700">
            {lastUpdated
              ? new Date(lastUpdated).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })
              : '-'}
          </span>
        </div>
      </div>
    </Dialog>
  );
}
