import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Header from "./components/Header/Header.jsx";
import Footer from "./components/Footer/Footer.jsx";
import RadioPlayer from "./components/RadioPlayer/RadioPlayer.jsx";
import ColunistasPublicos from "./components/Colunistas/ColunistasPublicos.jsx";

import Home from "./pages/Home/Home.jsx";
import Noticias from "./pages/Noticias/Noticias.jsx";
import NoticiaDetalhes from "./pages/NoticiaDetalhes/NoticiaDetalhes.jsx";
import Programas from "./pages/Programas/Programas.jsx";
import Programacao from "./pages/Programacao/Programacao.jsx";
import Equipe from "./pages/Equipe/Equipe.jsx";
import QuemSomos from "./pages/QuemSomos/QuemSomos.jsx";
import Contato from "./pages/Contato/Contato.jsx";
import NotFound from "./pages/NotFound/NotFound.jsx";
import PerfilColunista from "./pages/Colunistas/PerfilColunista.jsx";

import { PlayerProvider } from "./context/PlayerContext.jsx";
import { useAgora } from "./hooks/useApiResource.js";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function Layout() {
  const agora = useAgora();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <ScrollToTop />

      <Header />

      <main style={{ flex: 1, paddingBottom: 96 }}>
        <Routes>
          <Route
            path="/"
            element={<Home agora={agora} />}
          />

          <Route
            path="/noticias"
            element={<Noticias />}
          />

          <Route
            path="/noticias/:id"
            element={<NoticiaDetalhes />}
          />

          <Route
            path="/colunistas"
            element={
              <div className="tfm-colunistas-pagina">
                <div className="tfm-colunistas-inner">
                  <ColunistasPublicos pagina />
                </div>
              </div>
            }
          />

          <Route
            path="/colunistas/:slug"
            element={<PerfilColunista />}
          />

          <Route
            path="/programas"
            element={<Programas />}
          />

          <Route
            path="/programacao"
            element={<Programacao agora={agora} />}
          />

          <Route
            path="/equipe"
            element={<Equipe />}
          />

          <Route
            path="/quem-somos"
            element={<QuemSomos />}
          />

          <Route
            path="/contato"
            element={<Contato />}
          />

          <Route
            path="*"
            element={<NotFound />}
          />
        </Routes>
      </main>

      <Footer />

      <RadioPlayer agora={agora} />
    </div>
  );
}

export default function App() {
  return (
    <PlayerProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </PlayerProvider>
  );
}