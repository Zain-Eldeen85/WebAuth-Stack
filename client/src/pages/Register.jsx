import { useState } from "react";
import { Link } from "react-router-dom";
import { MdOutlineDriveFileRenameOutline, MdOutlineAlternateEmail } from "react-icons/md";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { FaRegUserCircle, FaShieldAlt, FaUserPlus } from "react-icons/fa";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { validationSchemaRegister } from "../utils/validationSchema";
import axios from "axios";
import Popup from "../components/Popup";
import config from "../config";

const Register = () => {
  const [popup, setPopup] = useState(false);
  const [id, setId] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  
  const initialValues = {
    username: "",
    email: "",
    fullName: "",
    password: "",
  };

  const onSubmit = async (values, action) => {
    const url = config.apiUrl;
    try {
      const response = await axios.post(`${url}/register`, values);

      if (response.status === 201) {
        alert(response.data.message);
        setPopup(true);
        setId(response.data.data._id);
        action.resetForm();
      } else {
        alert(response.data.message || "An error occurred.");
      }
    } catch (err) {
      if (err.response) {
        const { status, data } = err.response;
        if (status === 409) {
          alert("User with email or username already exists.");
        } else {
          alert(data.message || "An error occurred. Please try again.");
        }
      } else {
        alert("An error occurred. Please check your network and try again.");
      }
    } finally {
      action.setSubmitting(false);
    }
  };
  
  return (
    <>
      {popup && <Popup setPopup={setPopup} id={id} />}
      
      <div className="flex items-center justify-center min-h-screen px-4 py-16 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-indigo-600 rounded-full shadow-lg shadow-indigo-500/50">
                <FaShieldAlt className="text-4xl text-white" />
              </div>
            </div>
            <h1 className="mb-2 text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 sm:text-5xl">
              Create Your Account
            </h1>
            <p className="text-gray-400">Join us for secure passwordless authentication</p>
          </div>

          {/* Registration Form */}
          <div className="p-8 border shadow-2xl rounded-2xl bg-slate-800/50 border-slate-700 backdrop-blur-sm">
            <Formik
              initialValues={initialValues}
              onSubmit={onSubmit}
              validationSchema={validationSchemaRegister}
            >
              {({ isSubmitting }) => (
                <Form className="space-y-5">
                  <p className="text-xl font-semibold text-center text-white">
                    Sign up to get started
                  </p>

                  {/* Username Field */}
                  <div>
                    <label htmlFor="username" className="block mb-2 text-sm font-medium text-gray-300">
                      Username
                    </label>
                    <div className="relative">
                      <Field
                        type="text"
                        name="username"
                        className="w-full px-4 py-3 text-white transition-all duration-300 border rounded-lg bg-slate-900/50 border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pe-12"
                        placeholder="Choose a username"
                      />
                      <span className="absolute inset-y-0 grid px-4 end-0 place-content-center">
                        <FaRegUserCircle className="text-xl text-gray-400" />
                      </span>
                    </div>
                    <ErrorMessage
                      name="username"
                      component="div"
                      className="mt-1 text-sm text-red-400"
                    />
                  </div>

                  {/* Email Field */}
                  <div>
                    <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-300">
                      Email Address
                    </label>
                    <div className="relative">
                      <Field
                        type="email"
                        name="email"
                        className="w-full px-4 py-3 text-white transition-all duration-300 border rounded-lg bg-slate-900/50 border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pe-12"
                        placeholder="Enter your email"
                      />
                      <span className="absolute inset-y-0 grid px-4 end-0 place-content-center">
                        <MdOutlineAlternateEmail className="text-xl text-gray-400" />
                      </span>
                    </div>
                    <ErrorMessage
                      name="email"
                      component="div"
                      className="mt-1 text-sm text-red-400"
                    />
                  </div>

                  {/* Full Name Field */}
                  <div>
                    <label htmlFor="fullName" className="block mb-2 text-sm font-medium text-gray-300">
                      Full Name
                    </label>
                    <div className="relative">
                      <Field
                        type="text"
                        name="fullName"
                        className="w-full px-4 py-3 text-white transition-all duration-300 border rounded-lg bg-slate-900/50 border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pe-12"
                        placeholder="Enter your full name"
                      />
                      <span className="absolute inset-y-0 grid px-4 end-0 place-content-center">
                        <MdOutlineDriveFileRenameOutline className="text-xl text-gray-400" />
                      </span>
                    </div>
                    <ErrorMessage
                      name="fullName"
                      component="div"
                      className="mt-1 text-sm text-red-400"
                    />
                  </div>

                  {/* Password Field */}
                  <div>
                    <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-300">
                      Password
                    </label>
                    <div className="relative">
                      <Field
                        type={showPassword ? "text" : "password"}
                        name="password"
                        className="w-full px-4 py-3 text-white transition-all duration-300 border rounded-lg bg-slate-900/50 border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pe-12"
                        placeholder="Create a strong password"
                      />
                      <span 
                        className="absolute inset-y-0 grid px-4 transition-colors cursor-pointer end-0 place-content-center hover:text-white"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <LuEyeOff className="text-xl text-gray-400" />
                        ) : (
                          <LuEye className="text-xl text-gray-400" />
                        )}
                      </span>
                    </div>
                    <ErrorMessage
                      name="password"
                      component="div"
                      className="mt-1 text-sm text-red-400"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center justify-center w-full px-6 py-3 space-x-2 font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 hover:scale-105 hover:shadow-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="w-5 h-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <FaUserPlus className="text-xl" />
                        <span>Create Account</span>
                      </>
                    )}
                  </button>

                  {/* Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-600"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 text-gray-400 bg-slate-800">or</span>
                    </div>
                  </div>

                  {/* Login Link */}
                  <p className="text-center text-gray-400">
                    Already have an account?{" "}
                    <Link 
                      to="/login" 
                      className="font-semibold text-indigo-400 transition-colors hover:text-indigo-300 hover:underline"
                    >
                      Sign in here
                    </Link>
                  </p>
                </Form>
              )}
            </Formik>
          </div>

          {/* Security Badge */}
          <div className="flex items-center justify-center mt-6 space-x-2 text-sm text-gray-400">
            <FaShieldAlt className="text-green-500" />
            <span>Your data is secure and encrypted</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register;
