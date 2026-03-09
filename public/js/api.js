// Helper functions for API calls and LocalStorage

const API_BASE = '/api';

function getSavedUser() {
    const userStr = localStorage.getItem('hrms_user');
    if (!userStr) return null;
    try {
        return JSON.parse(userStr);
    } catch (e) {
        return null;
    }
}

function requireAuth(role) {
    const user = getSavedUser();
    if (!user) {
        window.location.href = '/';
        return null;
    }
    if (role && user.role !== role) {
        window.location.href = user.role === 'admin' ? '/admin/dashboard.html' : '/employee/dashboard.html';
        return null;
    }
    return user;
}

function logout() {
    localStorage.removeItem('hrms_user');
    window.location.href = '/';
}

async function fetchAPI(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json'
    };

    const userStr = localStorage.getItem('hrms_user');
    if (userStr) {
        try {
            const userData = JSON.parse(userStr);
            if (userData.token) {
                headers['Authorization'] = `Bearer ${userData.token}`;
            }
        } catch (e) {
            console.warn('Failed to parse user data from localStorage:', e);
        }
    }

    try {
        const finalHeaders = {
            ...headers,
            ...(options.headers || {})
        };

        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers: finalHeaders
        });

        // Handle Blob for Excel export
        if (response.headers.get('content-type')?.includes('spreadsheetml')) {
            return response.blob();
        }

        // Guard: if the server returns HTML (e.g. 404/500 page or redirect), don't try to parse as JSON
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            throw new Error(`Server returned non-JSON response (${response.status}) - The server might need to be restarted.`);
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'API Request Failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}
