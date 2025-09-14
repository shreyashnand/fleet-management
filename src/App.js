import React, { useState, useEffect } from 'react';

import Snackbar from '@mui/material/Snackbar';

import Alert from '@mui/material/Alert';

import VehicleTable from './components/VehicleTable';

import VehicleModal from './components/VehicleModal';

import { fetchStatistics, fetchVehicles } from './services/api';

import {
  addWebSocketListener,
  removeWebSocketListener,
  connectWebSocket,
} from './services/websocket';

function App() {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error',
  });

  const showToast = (message, severity = 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const [stats, setStats] = useState(null);

  const [statusFilter, setStatusFilter] = useState('all');

  const [vehicles, setVehicles] = useState([]);

  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    let intervalId;

    connectWebSocket();

    function getStatsAndVehicles() {
      setLoadingStats(true);

      Promise.all([
        fetchStatistics()
          .then(res => setStats(res.data || res))

          .catch(err => {
            setStats(null);

            showToast(err.message || 'Failed to fetch statistics', 'error');
          }),

        fetchVehicles()
          .then(res => setVehicles(res.data || res))

          .catch(err => {
            setVehicles([]);

            showToast(err.message || 'Failed to fetch vehicles', 'error');
          }),
      ]).finally(() => setLoadingStats(false));
    }

    getStatsAndVehicles();

    intervalId = setInterval(getStatsAndVehicles, 180000); // 3 minutes

    return () => clearInterval(intervalId);
  }, []);


  useEffect(() => {
    let wsListener;

    wsListener = update => {
      setVehicles(prev => {
        let arr = [];

        if (Array.isArray(prev)) arr = prev;
        else if (prev && Array.isArray(prev.data)) arr = prev.data;

        return arr.map(v => (v.id === update.id ? { ...v, ...update } : v));
      });
    };

    addWebSocketListener(wsListener);

    return () => {
      removeWebSocketListener(wsListener);
    };
  }, []);

  function getFilteredVehicles() {
    if (statusFilter === 'all') return vehicles;

    if (statusFilter === 'en route')
      return vehicles.filter(
        v => (v.status || '').toLowerCase().replace(/[-_ ]/g, '') === 'enroute'
      );

    return vehicles.filter(
      v => (v.status || '').toLowerCase() === statusFilter.replace(/[-_ ]/g, '')
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <header className="py-4 px-4 border-b bg-white">
          <div className="max-w-7xl ">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <span
                className="inline-block w-5 h-5 bg-green-600 rounded mr-2"
                style={{
                  background:
                    'linear-gradient(135deg, #4ade80 60%, #22d3ee 100%)',
                }}
              ></span>
              Fleet Tracking Dashboard
            </h1>

            <div className="text-gray-500 text-sm mt-1">
              Real-time vehicle monitoring • LogiFleet Case Study
            </div>
          </div>
        </header>

        <main className="max-w-8xl mx-auto py-4 px-4 grid grid-cols-1 md:grid-cols-4 gap-6">

          <aside className="md:col-span-1 space-y-6">

            <div className="bg-white rounded-lg border border-gray-200 mb-3 flex items-center gap-2 px-4 py-2">
              <svg
                className="w-5 h-5 text-green-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.53 16.11a6 6 0 016.95 0M5.07 12.66a10 10 0 0113.86 0M1.6 9.2a14 14 0 0120.8 0"
                />

                <circle cx="12" cy="20" r="1" fill="currentColor" />
              </svg>

              <span className="text-green-600 font-semibold text-sm">
                Live Updates Active
              </span>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <div className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-black"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
                Filter by Status
                {loadingStats && (
                  <svg
                    className="w-4 h-4 animate-spin text-blue-400 ml-1"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>

                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 mb-2">
                <button
                  className={`col-span-1 flex items-center justify-start gap-1 border ${statusFilter === 'all' ? 'border-blue-400 bg-blue-50 text-blue-700' : 'border-gray-200 bg-gray-50 text-gray-700'} font-semibold rounded-lg py-2 px-2 text-sm focus:outline-none`}
                  onClick={() => setStatusFilter('all')}
                >
                  <svg
                    className="w-2 h-2 text-blue-400 bg-blue-400 rounded-full"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  All <span className="ml-1">({vehicles.length})</span>
                </button>

                <button
                  className={`col-span-1 flex items-center justify-start gap-1 border ${statusFilter === 'idle' ? 'border-gray-400 bg-gray-100 text-gray-900' : 'border-gray-200 bg-gray-50 text-gray-700'} font-semibold rounded-lg py-2 px-2 text-sm focus:outline-none`}
                  onClick={() => setStatusFilter('idle')}
                >
                  <svg
                    className="w-2 h-2 text-gray-400 bg-gray-400 rounded-full"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  Idle{' '}
                  <span className="ml-1">
                    (
                    {
                      vehicles.filter(
                        v => (v.status || '').toLowerCase() === 'idle'
                      ).length
                    }
                    )
                  </span>
                </button>

                <button
                  className={`col-span-1 flex items-center justify-start gap-1 border ${statusFilter === 'en route' ? 'border-blue-400 bg-blue-100 text-blue-900' : 'border-blue-200 bg-blue-50 text-blue-700'} font-semibold rounded-lg py-2 px-2 text-sm focus:outline-none`}
                  onClick={() => setStatusFilter('en route')}
                >
                  <svg
                    className="w-2 h-2 text-blue-400 bg-blue-400 rounded-full"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  En Route{' '}
                  <span className="ml-1">
                    (
                    {
                      vehicles.filter(
                        v =>
                          (v.status || '')
                            .toLowerCase()
                            .replace(/[-_ ]/g, '') === 'enroute'
                      ).length
                    }
                    )
                  </span>
                </button>

                <button
                  className={`col-span-1 flex items-center justify-start gap-1 border ${statusFilter === 'delivered' ? 'border-green-400 bg-green-100 text-green-900' : 'border-green-200 bg-green-50 text-green-700'} font-semibold rounded-lg py-2 px-2 text-sm focus:outline-none`}
                  onClick={() => setStatusFilter('delivered')}
                >
                  <svg
                    className="w-2 h-2 text-green-400 bg-green-400 rounded-full"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  Delivered{' '}
                  <span className="ml-1">
                    (
                    {
                      vehicles.filter(
                        v => (v.status || '').toLowerCase() === 'delivered'
                      ).length
                    }
                    )
                  </span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4 relative min-h-[180px] flex flex-col justify-center">
              <div className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-black"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="10" />

                  <path d="M12 8v4l3 3" />
                </svg>
                Fleet Statistics
              </div>

              <div className="relative">
                {loadingStats && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80 z-10">
                    <svg
                      className="animate-spin h-8 w-8 text-blue-500"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>

                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      ></path>
                    </svg>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg py-2">
                    <span className="font-bold text-lg">
                      {stats?.total ?? '-'}
                    </span>

                    <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <circle cx="12" cy="8" r="4" />

                        <path d="M4 20c0-4 8-4 8-4s8 0 8 4" />
                      </svg>
                      TOTAL FLEET
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg py-2">
                    <span className="font-bold text-lg">
                      {stats?.average_speed ?? '-'}
                    </span>

                    <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <polyline points="3 17 9 11 13 15 21 7" />
                      </svg>
                      AVG SPEED
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg py-2">
                    <span className="font-bold text-lg">
                      {stats?.en_route ?? '-'}
                    </span>

                    <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                      </svg>
                      MOVING
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg py-2">
                    <span className="font-bold text-lg">
                      {stats?.timestamp
                        ? new Date(stats.timestamp).toLocaleTimeString(
                            'en-GB',
                            {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false,
                            }
                          )
                        : '-'}
                    </span>

                    <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <circle cx="12" cy="12" r="10" />

                        <path d="M12 8v4l3 3" />
                      </svg>
                      LAST UPDATE
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />

                    <path d="M12 8v4l3 3" />
                  </svg>
                  Updated 3s ago • Next update in ~3minutes
                </div>
              </div>
            </div>
          </aside>

          <section className="md:col-span-3">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold text-lg flex items-center gap-2">
                Vehicles ({getFilteredVehicles().length})
                {loadingStats && (
                  <svg
                    className="w-4 h-4 animate-spin text-blue-400 ml-1"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>

                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                )}
              </div>

              <span className="text-xs text-green-600 font-semibold">Live</span>
            </div>

            <VehicleTable
              onVehicleClick={setSelectedVehicle}
              vehiclesOverride={getFilteredVehicles()}
            />

            {selectedVehicle && (
              <VehicleModal
                vehicleId={selectedVehicle}
                onClose={() => setSelectedVehicle(null)}
                showToast={showToast}
              />
            )}
          </section>
        </main>
      </div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default App;
