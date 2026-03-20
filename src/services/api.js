import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const API = axios.create({ baseURL: API_BASE_URL });

// SIGNUP: For the "Sign up free" link
export const signup = (formData) => API.post("/auth/signup", formData);

// LOGIN: For your main "Sign In" button
export const login = (credentials) => API.post("/auth/login", credentials);

// PROJECTS: Create/fetch submissions (also served by /items alias in backend)
export const fetchProjects = () => API.get("/projects");
export const createProject = (data) => API.post("/projects", data);

// Backward compatible service (if you still use this name anywhere)
export const fetchItems = () => API.get("/items");

// =========================
// AI Hub (Meetings/Transcripts/Insights/Tasks)
// =========================
export const fetchMeetings = (ownerEmail) =>
  API.get("/meetings", { params: ownerEmail ? { ownerEmail } : {} });

export const createMeeting = (data) => API.post("/meetings", data);

export const fetchMeetingTranscripts = (meetingId, ownerEmail) =>
  API.get(`/transcripts/meetings/${meetingId}`, {
    params: ownerEmail ? { ownerEmail } : {},
  });

export const saveMeetingTranscript = (meetingId, data) =>
  API.post(`/transcripts/meetings/${meetingId}`, data);

export const searchTranscripts = ({ query, ownerEmail, limit } = {}) =>
  API.get("/transcripts", {
    params: {
      query: query || "",
      ownerEmail: ownerEmail || "",
      limit: limit || 20,
    },
  });

export const fetchInsights = (meetingId) => API.get(`/meetings/${meetingId}/insights`);

export const generateInsights = (meetingId, data) =>
  API.post(`/meetings/${meetingId}/insights`, data);

export const fetchTasks = (ownerEmail) =>
  API.get("/tasks", { params: ownerEmail ? { ownerEmail } : {} });

export const createTask = (data) => API.post("/tasks", data);

export default API;