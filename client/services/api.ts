import { Car, CarCreate } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const api = {
  createCar: async (data: CarCreate): Promise<Car> => {
    const response = await fetch(`${API_BASE_URL}/car/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail?.[0]?.msg || 'Failed to create car');
    }

    return response.json();
  },

  getCar: async (id: number): Promise<Car> => {
    const response = await fetch(`${API_BASE_URL}/car/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Car not found');
    }

    return response.json();
  },
};
