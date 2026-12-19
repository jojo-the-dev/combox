
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Charts from "./pages/Charts";
import ComicDetails from "./pages/ComicDetails";
import Portfolios from "./pages/Portfolios";
import PortfolioDetails from "./pages/PortfolioDetails";

import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";

import MyPortfolio from "./pages/MyPortfolio";

import Admin from "./pages/Admin";
import RequireAdmin from "./components/RequireAdmin";

import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/charts" element={<Charts />} />
          <Route path="/portfolios" element={<Portfolios />} />
          <Route path="/portfolios/:slug" element={<PortfolioDetails />} />
          <Route path="/comics/:slug" element={<ComicDetails />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/my-portfolio" element={<MyPortfolio />} />
          
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />
          
          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/reset-password"
            element={<ResetPassword />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
