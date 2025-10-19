import PropTypes from "prop-types";
import { MdError, MdWarning, MdInfo, MdCheckCircle, MdClose } from "react-icons/md";

const Toast = ({ type = "info", message, onClose }) => {
  const types = {
    success: {
      icon: MdCheckCircle,
      bgColor: "bg-green-500",
      borderColor: "border-green-600",
    },
    error: {
      icon: MdError,
      bgColor: "bg-red-500",
      borderColor: "border-red-600",
    },
    warning: {
      icon: MdWarning,
      bgColor: "bg-yellow-500",
      borderColor: "border-yellow-600",
    },
    info: {
      icon: MdInfo,
      bgColor: "bg-blue-500",
      borderColor: "border-blue-600",
    },
  };

  const { icon: Icon, bgColor, borderColor } = types[type];

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center space-x-3 px-6 py-4 ${bgColor} text-white rounded-lg shadow-2xl border-2 ${borderColor} animate-scaleIn max-w-md`}>
      <Icon className="text-2xl flex-shrink-0" />
      <p className="flex-1 font-medium">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 p-1 transition-colors rounded-full hover:bg-white/20"
        >
          <MdClose className="text-xl" />
        </button>
      )}
    </div>
  );
};

Toast.propTypes = {
  type: PropTypes.oneOf(["success", "error", "warning", "info"]),
  message: PropTypes.string.isRequired,
  onClose: PropTypes.func,
};

export default Toast;
