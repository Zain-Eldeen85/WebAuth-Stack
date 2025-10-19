import { Link } from "react-router-dom";
import { MdError, MdHome } from "react-icons/md";
import { FaArrowLeft } from "react-icons/fa";

const NotFound = () => {
  return (
    <div className="flex items-center justify-center min-h-screen px-4 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="text-center">
        {/* 404 Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="p-8 bg-red-600 rounded-full shadow-lg shadow-red-500/50 animate-pulse">
              <MdError className="text-8xl text-white" />
            </div>
          </div>
        </div>

        {/* Error Message */}
        <h1 className="mb-4 text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-purple-400">
          404
        </h1>
        
        <h2 className="mb-4 text-4xl font-bold text-white">
          Page Not Found
        </h2>
        
        <p className="max-w-md mx-auto mb-8 text-xl text-gray-400">
          Oops! The page you&apos;re looking for seems to have disappeared into the digital void.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/"
            className="flex items-center px-8 py-4 space-x-2 text-lg font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 hover:scale-105 hover:shadow-indigo-500/50"
          >
            <MdHome className="text-2xl" />
            <span>Go Home</span>
          </Link>
          
          <button
            onClick={() => window.history.back()}
            className="flex items-center px-8 py-4 space-x-2 text-lg font-semibold text-white transition-all duration-300 transform border-2 border-indigo-600 rounded-lg hover:bg-indigo-600 hover:scale-105"
          >
            <FaArrowLeft className="text-xl" />
            <span>Go Back</span>
          </button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12">
          <p className="mb-4 text-gray-400">You might want to try:</p>
          <div className="flex flex-wrap justify-center gap-4 text-indigo-400">
            <Link to="/" className="transition-colors hover:text-indigo-300 hover:underline">
              Home
            </Link>
            <span className="text-gray-600">•</span>
            <Link to="/login" className="transition-colors hover:text-indigo-300 hover:underline">
              Login
            </Link>
            <span className="text-gray-600">•</span>
            <Link to="/register" className="transition-colors hover:text-indigo-300 hover:underline">
              Register
            </Link>
            <span className="text-gray-600">•</span>
            <Link to="/dashboard" className="transition-colors hover:text-indigo-300 hover:underline">
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
