import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import { Register, Home, Dashboard, NotFound, PasskeySetup } from "./pages";
import Root from "./Root.jsx";
import Login from "./components/Login.jsx";
import ProtectedAuth from "./components/ProtectedAuth.jsx";

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Root />}>
      <Route index element={<Home />} />
      <Route 
        path="register" 
        element={
          <ProtectedAuth>
            <Register />
          </ProtectedAuth>
        } 
      />
      <Route 
        path="login" 
        element={
          <ProtectedAuth>
            <Login />
          </ProtectedAuth>
        } 
      />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="passkey-setup" element={<PasskeySetup />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  )
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
