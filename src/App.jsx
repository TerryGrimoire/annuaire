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
import Introuvable from "./pages/Introuvable";
import Seo from "./components/Seo";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Seo />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/associations/*" element={<Associations />} />
        <Route path="/evenements" element={<Evenements />} />
        <Route path="/mois-des-visibilites" element={<MoisDesVisibilites />} />
        <Route path="/marche/:adresse" element={<Marche />} />
        <Route path="/mentions" element={<Mentions />} />
        <Route path="*" element={<Introuvable />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
