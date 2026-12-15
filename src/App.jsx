
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";

function Charts() {
  return (
    <main>
      <h1>ComBox Charts</h1>
      <p>Discover the comics making waves.</p>
    </main>
  );
}

function Portfolios() {
  return (
    <main>
      <h1>Creator Portfolios</h1>
      <p>Discover comic creators, studios and publishers.</p>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/charts" element={<Charts />} />
        <Route path="/portfolios" element={<Portfolios />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
