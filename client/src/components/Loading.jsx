import PropTypes from "prop-types";

const Loading = ({ message = "Loading..." }) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="text-center">
        <div className="relative inline-block">
          {/* Spinner */}
          <div className="w-20 h-20 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
          
          {/* Center Dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-4 h-4 bg-indigo-600 rounded-full animate-pulse"></div>
          </div>
        </div>
        
        <p className="mt-6 text-xl font-semibold text-white">{message}</p>
        <p className="mt-2 text-gray-400">Please wait a moment</p>
      </div>
    </div>
  );
};

Loading.propTypes = {
  message: PropTypes.string,
};

export default Loading;
