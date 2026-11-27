import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import { User, ArrowRight } from "lucide-react";
import { API_URL } from "../config";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || "Login failed. Please check your credentials."
        );
      }

      if (!data.access_token || !data.user) {
        throw new Error("Invalid response received from the server.");
      }

      // Save login information
      localStorage.setItem("uptrail_token", data.access_token);
      localStorage.setItem("uptrail_user", JSON.stringify(data.user));

      // Navigate to dashboard
      navigate("/dashboard");

    } catch (err) {
      console.error("Login error:", err);

      if (
        err instanceof TypeError ||
        err.message === "Failed to fetch"
      ) {
        setError(
          "Cannot connect to the server. Please check whether your backend is running."
        );
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      <nav className="register-navbar">
        <BrandLogo />
      </nav>

      <main className="register-main">

        <div className="register-card">

          <div className="text-center mb-8">

            <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <User size={27} />
            </div>

            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back
            </h1>

            <p className="text-gray-500 mt-2">
              Continue your career journey with UPTRAIL.
            </p>

          </div>

          <form onSubmit={handleSubmit} className="register-form">

            <div>

              <label className="block text-sm font-medium mb-2 text-gray-700">
                Email address
              </label>

              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

            </div>

            <div>

              <label className="block text-sm font-medium mb-2 text-gray-700">
                Password
              </label>

              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

            </div>

            {error && (
              <p className="text-sm text-red-600 text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition"
            >
              {loading ? "Signing in..." : "Log in"}

              {!loading && <ArrowRight size={19} />}

            </button>

          </form>

          <p className="text-center text-sm text-gray-500 mt-7">

            Don't have an account?{" "}

            <Link
              to="/register"
              className="text-indigo-600 font-semibold hover:text-indigo-800"
            >
              Create account
            </Link>

          </p>

        </div>

      </main>

    </div>
  );
}

export default Login;