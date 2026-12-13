import {BrowserRouter,Routes,Route} from "react-router-dom";
import {AuthProvider} from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Datasets from "./pages/Datasets";
import History from "./pages/History";
import Farewell from "./pages/Farewell";
export default function App(){return <BrowserRouter><AuthProvider><Routes><Route path="/" element={<Landing/>}/><Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/><Route element={<ProtectedRoute><Layout/></ProtectedRoute>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/datasets" element={<Datasets/>}/><Route path="/history" element={<History/>}/><Route path="/farewell" element={<Farewell/>}/></Route></Routes></AuthProvider></BrowserRouter>}
