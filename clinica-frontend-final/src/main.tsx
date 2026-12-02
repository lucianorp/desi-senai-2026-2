import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router";
import Login from "./pages/Login";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import DashboardLayout from "./layouts/DashboardLayout";
import PrivateRoute from "./components/PrivateRoute";
import { AuthProvider } from "./context/AuthContext";
import Dashboard from "./pages/Dashboard";
import MedicalRecordList from "./components/MedicalRecordList";
import RegisterFormPatient from "./components/RegisterFormPatient";
import ConsultationForm from "./components/ConsultationForm";
import ExamsForm from "./components/ExamsForm";
import PatientDetails from "./components/PatientDetails";

const router = createBrowserRouter([
  {
    path: "/",
    // element:<div>Olá</div>
    element: <Login />,
  },
  {
    // path: "/dashboard",
    // element: <Dashboard />,
  },
  {
    element: (
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    ),
    children: [
      { path: "/dashboard", element: <Dashboard/> },
      { path: "/prontuarios", element: <MedicalRecordList/> },
      { path: "/pacientes", element: <RegisterFormPatient/> },
      { path: "/consultas", element: <ConsultationForm/> },
      { path: "/exames", element: <ExamsForm/> },
       { path: '/paciente/:id', element:<PatientDetails/> }
      // { path: "/exames", element: <ExamsPage /> },
    ],
  },
]);

// import App from './App.tsx'

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ToastContainer />
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
    {/* <App /> */}
  </StrictMode>,
);
