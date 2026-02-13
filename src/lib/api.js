const API_BASE_URL = "http://localhost:8000/api/v1";

export const api = {
    // User endpoints
    users: {
        create: async (userData) => {
            const response = await fetch(`${API_BASE_URL}/users/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(userData),
            });
            if (!response.ok) throw new Error("Failed to create user");
            return response.json();
        },
        getByUid: async (uid) => {
            const response = await fetch(`${API_BASE_URL}/users/by-uid/${uid}`);
            if (response.status === 404) return null;
            if (!response.ok) throw new Error("Failed to fetch user");
            return response.json();
        }
    },

    // Environment endpoints
    environment: {
        getCurrent: async (lat, lon) => {
            const response = await fetch(
                `${API_BASE_URL}/environment/current?lat=${lat}&lon=${lon}`
            );
            if (!response.ok) throw new Error("Failed to fetch environment data");
            return response.json();
        },
    },

    // Report endpoints
    reports: {
        generate: async (firebaseUid) => {
            const response = await fetch(`${API_BASE_URL}/reports/generate/${firebaseUid}`, {
                method: "POST"
            });
            if (!response.ok) throw new Error("Failed to generate report");
            return response.json();
        }
    }
};
