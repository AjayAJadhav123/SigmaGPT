const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

export async function apiFetch(path, options = {}) {
    const token = localStorage.getItem("sigmaGPTToken");
    const headers = new Headers(options.headers);
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers });
    if (response.status === 401 && token) {
        localStorage.removeItem("sigmaGPTToken");
        window.dispatchEvent(new Event("sigma-auth-expired"));
    }
    return response;
}
