import { useState } from "react";
import { apiFetch } from "./api.js";
import "./Login.css";

function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await apiFetch("/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });
            const result = await response.json();
            if (!response.ok) {
                setError(result.error || "Unable to sign in.");
                return;
            }
            onLogin(result.token);
        } catch {
            setError("Unable to reach the server. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="loginPage">
            <form className="loginCard" onSubmit={handleSubmit}>
                <h1>SigmaGPT</h1>
                <p>Sign in to continue</p>
                <label htmlFor="username">Username</label>
                <input
                    id="username"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                />
                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />
                {error && <p className="loginError" role="alert">{error}</p>}
                <button type="submit" disabled={loading}>
                    {loading ? "Signing in..." : "Sign in"}
                </button>
            </form>
        </main>
    );
}

export default Login;
