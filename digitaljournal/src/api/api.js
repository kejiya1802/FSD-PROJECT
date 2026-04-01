// src/api/api.js

// Get API URL from .env
const API_URL = import.meta.env.VITE_API_URL;

// Fetch all journal entries
export const fetchEntries = async () => {
  const response = await fetch(`${API_URL}/entries`);
  const data = await response.json();
  return data;
};

// Add a new entry
export const addEntry = async (entry) => {
  const response = await fetch(`${API_URL}/entries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entry),
  });
  return response.json();
};