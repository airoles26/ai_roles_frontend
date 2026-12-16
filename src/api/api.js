
import axios from "axios";

// ========================================
// API BASE URL
// ========================================

const BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://192.168.100.25:8000/api/v1"
).replace(/\/+$/, "");


// ========================================
// PUBLIC API
// No authentication required
// ========================================

export const publicApi = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});


// ========================================
// AUTHENTICATED API
// Requires token for protected endpoints
// ========================================

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});


// ========================================
// REQUEST INTERCEPTOR
// Attach token only to authenticated API
// ========================================

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("access") ||
      sessionStorage.getItem("access");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);


// ========================================
// RESPONSE INTERCEPTOR
// Handle expired or invalid tokens
// ========================================

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      console.warn(
        "Authentication required or token expired:",
        error.config?.url
      );
    }

    return Promise.reject(error);
  }
);


// ========================================
// PUBLIC JOB APIs
// ========================================

export const jobsApi = {
  getJobs: (params = {}) =>
    publicApi.get("/jobs/", { params }),

  getJobDetails: (slug) =>
    publicApi.get(`/jobs/${encodeURIComponent(slug)}/`),

  getJobStats: () =>
    publicApi.get("/jobs/stats/"),

  getCompanies: () =>
    publicApi.get("/companies/"),

  getCategories: () =>
    publicApi.get("/categories/"),

  getSkills: () =>
    publicApi.get("/skills/"),
};





export const savedJobsApi = {
  // Get saved jobs, including search and pagination.
  getSavedJobs: (params = {}) =>
    api.get("/saved-jobs/", { params }),

  // Save a job.
  saveJob: (jobId) =>
    api.post("/saved-jobs/", {
      job_id: jobId,
    }),

  // Check if a specific job is saved.
  checkSaved: (jobId) =>
    api.get(`/saved-jobs/check/${jobId}/`),

  // Remove a saved job.
  removeSavedJob: (jobId) =>
    api.delete(`/saved-jobs/${jobId}/`),
};



export const workerSettingsApi = {
  get: () => api.get("/worker/settings/"),

  update: (data) =>
    api.patch("/worker/settings/", data),

  changePassword: (data) =>
    api.post(
      "/worker/settings/change-password/",
      data
    ),

  requestDeletion: (reason = "") =>
    api.post(
      "/worker/settings/delete-account/",
      { reason }
    ),
};



export const autoApplyApi = {
  dashboard: () =>
    api.get("/worker/auto-apply/dashboard/"),

  getSettings: () =>
    api.get("/worker/auto-apply/settings/"),

  updateSettings: (data) =>
    api.patch("/worker/auto-apply/settings/", data),

  jobs: (params = {}) =>
    api.get("/worker/auto-apply/jobs/", { params }),

  create: (jobId) =>
    api.post("/worker/auto-apply/", {
      job_id: jobId,
    }),

  history: (params = {}) =>
    api.get("/worker/auto-apply/history/", { params }),

  approve: (taskId) =>
    api.post(`/worker/auto-apply/${taskId}/approve/`),

  cancel: (taskId) =>
    api.post(`/worker/auto-apply/${taskId}/cancel/`),
};





// ========================================
// DEFAULT EXPORT
// Existing authenticated imports still work
// ========================================

export default api;
