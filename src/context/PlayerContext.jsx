import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { RADIO_STREAM_URL } from "../config/radio";

const PlayerContext = createContext(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer precisa estar dentro de <PlayerProvider>.");
  return ctx;
}

export const STREAM_CONFIGURADO =
  typeof RADIO_STREAM_URL === "string" &&
  /^https?:\/\//i.test(RADIO_STREAM_URL) &&
  !RADIO_STREAM_URL.includes("https://e-spo-104.fabricahost.com.br/topfmbauru?f=1795478603N01M85DTJ2M7MY2RCW8ZJZQC4X9&tid=01M85DTJ2M2NYAXWEDER54APF9");

// O <audio> vive aqui, fora das rotas, para nunca ser desmontado ao navegar.
// Em rádio ao vivo o src é atribuído no play e liberado no pause: manter o
// stream carregado em pausa faz o áudio voltar atrasado em relação à emissora.
export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [erro, setErro] = useState(null);
  const [volume, setVolume] = useState(0.8);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const parar = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    setPlaying(false);
    setBuffering(false);
  }, []);

  const tocar = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!STREAM_CONFIGURADO) {
      setErro("URL do stream não configurada em src/config/radio.js.");
      return;
    }
    setErro(null);
    setBuffering(true);
    try {
      audio.src = RADIO_STREAM_URL;
      audio.volume = volume;
      await audio.play();
      setPlaying(true);
    } catch (e) {
      console.error("[player] falha ao iniciar o stream", e);
      setPlaying(false);
      setErro("Não foi possível iniciar a transmissão. Toque no botão novamente.");
    } finally {
      setBuffering(false);
    }
  }, [volume]);

  const alternar = useCallback(() => {
    if (playing) parar();
    else tocar();
  }, [playing, parar, tocar]);

  const valor = useMemo(
    () => ({ playing, buffering, erro, volume, setVolume, tocar, parar, alternar, streamConfigurado: STREAM_CONFIGURADO }),
    [playing, buffering, erro, volume, tocar, parar, alternar]
  );

  return (
    <PlayerContext.Provider value={valor}>
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          setPlaying(true);
          setBuffering(false);
        }}
        onWaiting={() => setBuffering(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setBuffering(false);
          setErro("A transmissão caiu ou o endereço do stream está incorreto.");
        }}
      />
      {children}
    </PlayerContext.Provider>
  );
}
