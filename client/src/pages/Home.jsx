import { Link } from "react-router-dom";
import { FaShieldAlt, FaFingerprint, FaLock, FaRocket, FaUserCircle, FaChartLine } from "react-icons/fa";
import { MdSecurity, MdDashboard } from "react-icons/md";
import { useState, useEffect } from "react";

const Home = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");

  useEffect(() => {
    // Check authentication status
    const userId = localStorage.getItem("userId");
    const storedUsername = localStorage.getItem("username");
    setIsAuthenticated(!!userId);
    setUsername(storedUsername || "User");

    // Listen for auth changes
    const handleAuthChange = () => {
      const userId = localStorage.getItem("userId");
      const storedUsername = localStorage.getItem("username");
      setIsAuthenticated(!!userId);
      setUsername(storedUsername || "User");
    };

    window.addEventListener("authChange", handleAuthChange);
    return () => window.removeEventListener("authChange", handleAuthChange);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Hero Section */}
      <div className="px-4 py-20 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-indigo-600 rounded-full shadow-lg shadow-indigo-500/50">
              <FaShieldAlt className="text-6xl text-white" />
            </div>
          </div>
          
          {isAuthenticated ? (
            <>
              <h1 className="mb-6 text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 sm:text-6xl md:text-7xl">
                Welcome Back, {username}!
              </h1>
              
              <p className="max-w-3xl mx-auto mb-10 text-xl text-gray-300 sm:text-2xl">
                Your account is secured with advanced WebAuthn technology. 
                Access your dashboard to manage your passkeys and security settings.
              </p>
              
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  to="/dashboard"
                  className="px-8 py-4 text-lg font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 hover:scale-105 hover:shadow-indigo-500/50 flex items-center space-x-2"
                >
                  <MdDashboard />
                  <span>Go to Dashboard</span>
                </Link>
              </div>

              {/* User Stats Section */}
              <div className="grid gap-6 mt-16 md:grid-cols-3">
                <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105">
                  <div className="flex items-center justify-center mb-3">
                    <FaUserCircle className="text-4xl text-indigo-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">Active</div>
                  <div className="text-sm text-gray-400">Account Status</div>
                </div>
                <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105">
                  <div className="flex items-center justify-center mb-3">
                    <FaShieldAlt className="text-4xl text-green-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">Protected</div>
                  <div className="text-sm text-gray-400">Security Status</div>
                </div>
                <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105">
                  <div className="flex items-center justify-center mb-3">
                    <FaChartLine className="text-4xl text-purple-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">Enhanced</div>
                  <div className="text-sm text-gray-400">Authentication</div>
                </div>
              </div>
            </>
          ) : (
            <>
              <h1 className="mb-6 text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 sm:text-6xl md:text-7xl">
                Secure Web Authentication
              </h1>
              
              <p className="max-w-3xl mx-auto mb-10 text-xl text-gray-300 sm:text-2xl">
                Experience passwordless authentication with WebAuthn technology. 
                Fast, secure, and seamless login using biometrics and passkeys.
              </p>
              
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  to="/register"
                  className="px-8 py-4 text-lg font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 hover:scale-105 hover:shadow-indigo-500/50"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="px-8 py-4 text-lg font-semibold text-white transition-all duration-300 transform border-2 border-indigo-600 rounded-lg hover:bg-indigo-600 hover:scale-105"
                >
                  Sign In
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Features Section */}
        <div className="grid gap-8 mt-24 md:grid-cols-2 lg:grid-cols-4">
          <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105 hover:border-indigo-500">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-indigo-600 rounded-lg">
                <FaFingerprint className="text-4xl text-white" />
              </div>
            </div>
            <h3 className="mb-3 text-xl font-bold text-center text-white">
              Biometric Auth
            </h3>
            <p className="text-center text-gray-400">
              Use your fingerprint or face ID for instant secure access
            </p>
          </div>

          <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105 hover:border-purple-500">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-purple-600 rounded-lg">
                <MdSecurity className="text-4xl text-white" />
              </div>
            </div>
            <h3 className="mb-3 text-xl font-bold text-center text-white">
              Enhanced Security
            </h3>
            <p className="text-center text-gray-400">
              Military-grade encryption protects your data at all times
            </p>
          </div>

          <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105 hover:border-pink-500">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-pink-600 rounded-lg">
                <FaLock className="text-4xl text-white" />
              </div>
            </div>
            <h3 className="mb-3 text-xl font-bold text-center text-white">
              No Passwords
            </h3>
            <p className="text-center text-gray-400">
              Say goodbye to forgotten passwords and security risks
            </p>
          </div>

          <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105 hover:border-cyan-500">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-cyan-600 rounded-lg">
                <FaRocket className="text-4xl text-white" />
              </div>
            </div>
            <h3 className="mb-3 text-xl font-bold text-center text-white">
              Lightning Fast
            </h3>
            <p className="text-center text-gray-400">
              Sign in within seconds with seamless authentication
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid gap-8 mt-24 md:grid-cols-3">
          <div className="p-8 text-center border rounded-xl bg-slate-800/30 border-slate-700 backdrop-blur-sm">
            <div className="mb-2 text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              99.9%
            </div>
            <div className="text-lg text-gray-300">Uptime Guarantee</div>
          </div>
          <div className="p-8 text-center border rounded-xl bg-slate-800/30 border-slate-700 backdrop-blur-sm">
            <div className="mb-2 text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              &lt;2s
            </div>
            <div className="text-lg text-gray-300">Average Login Time</div>
          </div>
          <div className="p-8 text-center border rounded-xl bg-slate-800/30 border-slate-700 backdrop-blur-sm">
            <div className="mb-2 text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-cyan-400">
              100%
            </div>
            <div className="text-lg text-gray-300">Secure Authentication</div>
          </div>
        </div>

        {/* CTA Section */}
        {!isAuthenticated && (
          <div className="p-12 mt-24 text-center border rounded-2xl bg-gradient-to-r from-indigo-900/50 to-purple-900/50 border-indigo-700 backdrop-blur-sm">
            <h2 className="mb-4 text-4xl font-bold text-white">
              Ready to Get Started?
            </h2>
            <p className="mb-8 text-xl text-gray-300">
              Join thousands of users experiencing secure, passwordless authentication
            </p>
            <Link
              to="/register"
              className="inline-block px-10 py-4 text-lg font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 hover:scale-105 hover:shadow-indigo-500/50"
            >
              Create Account Now
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
