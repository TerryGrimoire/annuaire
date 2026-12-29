import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import Home from "./pages/Home";
import Faq from "./pages/Faq";
import Associations from "./pages/Associations";
import Evenements from "./pages/Evenements";
import MoisDesVisibilites from "./pages/MoisDesVisibilites";
import Marche from "./pages/Marche";
import Mentions from "./pages/Mentions";

import "./App.css";

function App() {
  const helmet = {
    title: "LGBT Réunion",
    href: "https://lgtbreunion.re",
    description: "Toutes les informations et actualités pour la communauté LGBT de La Réunion.",
  };
  return (
    <BrowserRouter>
      <Header helmet={helmet} />
      <Routes>
        <Route path="/" element={<Home helmet={helmet} />} />
        <Route path="/Faq" element={<Faq helmet={helmet} />} />
        <Route path="/Associations/*" element={<Associations helmet={helmet} />} />
        <Route path="/Evenements" element={<Evenements />} />
        <Route path="/mois-des-visibilites" element={<MoisDesVisibilites />} />
        <Route path="/marche/:adresse" element={<Marche />} />
        <Route path="/Mentions" element={<Mentions />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
