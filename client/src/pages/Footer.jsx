
import { FaShieldAlt, FaGithub, FaTwitter, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const Footer = () => {
  return (
    <footer className="text-gray-300 border-t bg-slate-900 border-slate-800">
      <div className="px-4 py-12 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand Section */}
          <div>
            <div className="flex items-center mb-4 space-x-3">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <FaShieldAlt className="text-2xl text-white" />
              </div>
              <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                WebAuth
              </span>
            </div>
            <p className="text-gray-400">
              Secure, passwordless authentication for the modern web. 
              Experience the future of login security today.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="/" className="transition-colors hover:text-indigo-400">
                  Home
                </a>
              </li>
              <li>
                <a href="/register" className="transition-colors hover:text-indigo-400">
                  Register
                </a>
              </li>
              <li>
                <a href="/login" className="transition-colors hover:text-indigo-400">
                  Login
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Connect With Us</h3>
            <div className="flex space-x-4 mb-4">
              <a
                href="#"
                className="p-3 transition-all duration-300 transform border rounded-lg border-slate-700 hover:border-indigo-500 hover:scale-110"
              >
                <FaGithub className="text-xl" />
              </a>
              <a
                href="#"
                className="p-3 transition-all duration-300 transform border rounded-lg border-slate-700 hover:border-indigo-500 hover:scale-110"
              >
                <FaTwitter className="text-xl" />
              </a>
              <a
                href="#"
                className="p-3 transition-all duration-300 transform border rounded-lg border-slate-700 hover:border-indigo-500 hover:scale-110"
              >
                <FaLinkedin className="text-xl" />
              </a>
              <a
                href="#"
                className="p-3 transition-all duration-300 transform border rounded-lg border-slate-700 hover:border-indigo-500 hover:scale-110"
              >
                <MdEmail className="text-xl" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 text-center border-t border-slate-800">
          <p className="text-gray-400">
            © {new Date().getFullYear()} WebAuth. All rights reserved. Built with ❤️ using WebAuthn
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

