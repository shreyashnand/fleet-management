import React, { useEffect, useState } from 'react';
import { fetchVehicles } from '../services/api';
import { addWebSocketListener, connectWebSocket } from '../services/websocket';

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

export default function VehicleTable({ onVehicleClick, vehiclesOverride }) {
  const [vehicles, setVehicles] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  useEffect(() => {
    if (!vehiclesOverride) {
      fetchVehicles().then(setVehicles);

      connectWebSocket(update => {
        setVehicles(prev => {
          const arr = Array.isArray(prev)
            ? prev
            : Array.isArray(prev?.data)
              ? prev.data
              : [];
          return arr.map(v => (v.id === update.id ? { ...v, ...update } : v));
        });
      });

      const listener = update => {
        setVehicles(prev => {
          const arr = Array.isArray(prev)
            ? prev
            : Array.isArray(prev?.data)
              ? prev.data
              : [];
          return arr.map(v => (v.id === update.id ? { ...v, ...update } : v));
        });
      };
      addWebSocketListener(listener);

      return () => {};
    }
  }, [vehiclesOverride]);

  function extractList(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    if (Array.isArray(val.data)) return val.data;
    return [];
  }
  let vehicleList = extractList(
    vehiclesOverride !== null && vehiclesOverride !== undefined
      ? vehiclesOverride
      : vehicles
  );

  if (sortConfig.key) {
    vehicleList = [...vehicleList].sort((a, b) => {
      let aVal = '';
      let bVal = '';
      if (sortConfig.key === 'vehicle') {
        aVal = a.vehicleNumber || a.vehicleCode || a.id || '';
        bVal = b.vehicleNumber || b.vehicleCode || b.id || '';
      } else if (sortConfig.key === 'driver') {
        aVal = a.driver || a.name || a.driverName || '';
        bVal = b.driver || b.name || b.driverName || '';
      }
      aVal = aVal.toString().toLowerCase();
      bVal = bVal.toString().toLowerCase();
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  function handleSort(key) {
    setSortConfig(prev => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white rounded-lg border table-fixed">
        <thead>
          <tr className="bg-gray-50 border-b sticky top-0 z-30">
            <th
              className="px-4 py-2 text-sm font-bold text-gray-700 text-left whitespace-nowrap min-w-[120px] sticky left-0 z-40 bg-white cursor-pointer select-none"
              onClick={() => handleSort('vehicle')}
            >
              Vehicle
              <span className="ml-1 inline-block align-middle">
                {sortConfig.key === 'vehicle' ? (
                  sortConfig.direction === 'asc' ? (
                    '▲'
                  ) : (
                    '▼'
                  )
                ) : (
                  <span className="text-gray-300">▲▼</span>
                )}
              </span>
            </th>
            <th
              className="px-4 py-2 text-sm font-bold text-gray-700 text-left whitespace-nowrap min-w-[180px] bg-white cursor-pointer select-none"
              onClick={() => handleSort('driver')}
            >
              Driver
              <span className="ml-1 inline-block align-middle">
                {sortConfig.key === 'driver' ? (
                  sortConfig.direction === 'asc' ? (
                    '▲'
                  ) : (
                    '▼'
                  )
                ) : (
                  <span className="text-gray-300">▲▼</span>
                )}
              </span>
            </th>
            <th className="px-4 py-2 text-sm font-bold text-gray-700 text-left whitespace-nowrap min-w-[110px] bg-white">
              Status
            </th>
            <th className="px-4 py-2 text-sm font-bold text-gray-700 text-left whitespace-nowrap min-w-[90px] bg-white">
              Speed
            </th>
            <th className="px-4 py-2 text-sm font-bold text-gray-700 text-left whitespace-nowrap min-w-[200px] bg-white">
              Destination
            </th>
            <th className="px-4 py-2 text-sm font-bold text-gray-700 text-left whitespace-nowrap min-w-[60px] bg-white">
              ETA
            </th>
            <th className="px-4 py-2 text-sm font-bold text-gray-700 text-left whitespace-nowrap min-w-[200px] bg-white">
              Last Update
            </th>
            <th className="px-4 py-2 text-sm font-bold text-gray-700 text-left whitespace-nowrap min-w-[140px] bg-white">
              Location
            </th>
          </tr>
        </thead>
        <tbody>
          {vehicleList.map(v => (
            <tr
              key={v.id}
              className="hover:bg-blue-50 cursor-pointer border-b border-gray-200"
              onClick={() => onVehicleClick(v.id)}
            >
              <td className="px-4 py-2 text-sm sticky left-0 z-10 bg-white">
                <button
                  className="text-blue-700 underline font-medium hover:text-blue-900"
                  type="button"
                >
                  {v.vehicleNumber || v.vehicleCode || v.id}
                </button>
              </td>
              <td className="px-4 py-2 text-sm">
                {v.driver || v.name || v.driverName || '-'}
              </td>
              <td className="px-4 py-2 text-sm">{getStatusPill(v.status)}</td>
              <td className="px-4 py-2 text-sm">
                <span className="bg-gray-200 text-black font-bold px-2 py-0.5 rounded text-xs whitespace-nowrap">
                  {v.speed ? `${v.speed} mph` : '0 mph'}
                </span>
              </td>
              <td className="px-4 py-2 text-sm">{v.destination || '-'}</td>
              <td className="px-4 py-2 text-sm">{v.eta || '-'}</td>
              <td className="px-4 py-2 text-sm text-gray-500">
                {v.lastUpdated
                  ? new Date(v.lastUpdated).toLocaleString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false,
                    })
                  : '-'}
              </td>
              <td className="px-4 py-2 text-sm whitespace-nowrap">
                {(() => {
                  const loc = v.location || v.currentLocation || v.position;
                  if (!loc) return '-';
                  if (
                    typeof loc === 'object' &&
                    loc.lat !== undefined &&
                    loc.lng !== undefined
                  ) {
                    const lat = Number(loc.lat).toFixed(2);
                    const lng = Number(loc.lng).toFixed(2);
                    return `${lat}, ${lng}`;
                  }
                  return typeof loc === 'string' ? loc : JSON.stringify(loc);
                })()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
