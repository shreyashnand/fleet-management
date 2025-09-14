const API_BASE = 'https://case-study-26cf.onrender.com/api/vehicles';
const API_STATISTICS = 'https://case-study-26cf.onrender.com/api/statistics';

export async function fetchVehicles() {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('failed to fetch vehicles');
    return res.json();
  } catch (error) {
    throw new Error('failed to fetch' + error.message);
  }
}

export async function fetchStatistics() {
  try {
    const res = await fetch(API_STATISTICS);
    if (!res.ok) throw new Error('Failed to fetch statistics');
    return res.json();
  } catch (error) {
    throw new Error('fetchStatistics' + error.message);
  }
}

export async function fetchVehicle(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}`);
    if (!res.ok) throw new Error('failed to fetch  vehicles');
    return res.json();
  } catch (error) {
    throw new Error('fetchVehicle' + error.message);
  }
}

export async function fetchVehiclesByStatus(status) {
  try {
    const res = await fetch(`${API_BASE}/status/${status}`);
    if (!res.ok) throw new Error('failed to fetch  vehicles by status');
    return res.json();
  } catch (error) {
    throw new Error('fetchVehiclesByStatus' + error.message);
  }
}

export async function updateVehicleStatus(id, status) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('faiiled to update status');
    return res.json();
  } catch (error) {
    throw new Error('updateVehicleStatus' + error.message);
  }
}
