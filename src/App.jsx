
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
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
