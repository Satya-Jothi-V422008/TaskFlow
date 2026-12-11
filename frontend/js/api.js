
/* ========================================
   TASKFLOW - API CONNECTION
   ======================================== */

// Backend server address
const API_BASE_URL = "http://localhost:8080/api";

// Token storage key
const TOKEN_KEY = "taskflow_token";


/* ========================================
   AUTHENTICATION TOKEN MANAGEMENT
   ======================================== */

const AuthToken = {

    getToken() {
        return localStorage.getItem(TOKEN_KEY);
    },

    setToken(token) {
        localStorage.setItem(TOKEN_KEY, token);
    },

    clearToken() {
        localStorage.removeItem(TOKEN_KEY);
    },

    isLoggedIn() {
        return Boolean(this.getToken());
    }

};


/* ========================================
   COMMON API REQUEST HANDLER
   ======================================== */

async function apiRequest(endpoint, options = {}) {

    const token = AuthToken.getToken();

    const headers = {
        ...options.headers
    };

    if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    try {

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,
                headers,
                credentials: "include"
            }
        );

        if (response.status === 204) {
            return null;
        }

        const contentType = response.headers.get("content-type");

        let data = null;

        if (contentType && contentType.includes("application/json")) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        if (!response.ok) {

            const message =
                typeof data === "object" && data !== null
                    ? data.message || data.error || "Something went wrong."
                    : data || "Something went wrong.";

            throw new Error(message);
        }

        return data;

    } catch (error) {

        console.error("TaskFlow API Error:", error);

        throw error;
    }

}


/* ========================================
   AUTHENTICATION API
   ======================================== */

const AuthAPI = {

    async register(userData) {
        return apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify(userData)
        });
    },

    async login(credentials) {

        const response = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials)
        });

        if (response && response.token) {
            AuthToken.setToken(response.token);
        }

        return response;
    },

    async logout() {

        try {
            await apiRequest("/auth/logout", {
                method: "POST"
            });
        } finally {
            AuthToken.clearToken();
        }

    }

};


/* ========================================
   TASK API
   ======================================== */

const TaskAPI = {

    async getAll() {
        return apiRequest("/tasks");
    },

    async getById(id) {
        return apiRequest(`/tasks/${id}`);
    },

    async create(taskData) {
        return apiRequest("/tasks", {
            method: "POST",
            body: JSON.stringify(taskData)
        });
    },

    async update(id, taskData) {
        return apiRequest(`/tasks/${id}`, {
            method: "PUT",
            body: JSON.stringify(taskData)
        });
    },

    async delete(id) {
        return apiRequest(`/tasks/${id}`, {
            method: "DELETE"
        });
    }

};


/* ========================================
   PROJECT API
   ======================================== */

const ProjectAPI = {

    async getAll() {
        return apiRequest("/projects");
    },

    async getById(id) {
        return apiRequest(`/projects/${id}`);
    },

    async create(projectData) {
        return apiRequest("/projects", {
            method: "POST",
            body: JSON.stringify(projectData)
        });
    },

    async update(id, projectData) {
        return apiRequest(`/projects/${id}`, {
            method: "PUT",
            body: JSON.stringify(projectData)
        });
    },

    async delete(id) {
        return apiRequest(`/projects/${id}`, {
            method: "DELETE"
        });
    }

};


/* ========================================
   USER PROFILE API
   ======================================== */

const UserAPI = {

    async getProfile() {
        return apiRequest("/users/profile");
    },

    async updateProfile(userData) {
        return apiRequest("/users/profile", {
            method: "PUT",
            body: JSON.stringify(userData)
        });
    },

    async changePassword(passwordData) {
        return apiRequest("/users/password", {
            method: "PUT",
            body: JSON.stringify(passwordData)
        });
    }

};


/* ========================================
   DASHBOARD API
   ======================================== */

const DashboardAPI = {

    async getStats() {
        return apiRequest("/dashboard/stats");
    }

};


/* ========================================
   GLOBAL API ACCESS
   ======================================== */

window.TaskFlowAPI = {
    request: apiRequest,
    AuthToken,
    AuthAPI,
    TaskAPI,
    ProjectAPI,
    UserAPI,
    DashboardAPI
};
