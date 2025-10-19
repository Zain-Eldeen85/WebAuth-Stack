import PropTypes from "prop-types";

const Card = ({ 
  children, 
  className = "", 
  hover = false,
  gradient = false 
}) => {
  const baseClasses = "p-6 border rounded-xl backdrop-blur-sm transition-all duration-300";
  const hoverClasses = hover ? "transform hover:scale-105 hover:shadow-xl cursor-pointer" : "";
  const gradientClasses = gradient 
    ? "bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700" 
    : "bg-slate-800/50 border-slate-700";

  return (
    <div className={`${baseClasses} ${hoverClasses} ${gradientClasses} ${className}`}>
      {children}
    </div>
  );
};

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  hover: PropTypes.bool,
  gradient: PropTypes.bool,
};

export default Card;
