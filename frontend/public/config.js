// Placeholder for local (non-Docker) dev — overwritten by the container entrypoint at start
// with the real API_BASE_URL env var. See AI_CONTEXT.md §8.
window.__APP_CONFIG__ = {
  API_BASE_URL: "http://localhost:3000/api/v1",
};
