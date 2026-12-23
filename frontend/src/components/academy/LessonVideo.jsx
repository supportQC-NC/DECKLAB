// components/academy/LessonVideo.jsx — lecteur vidéo de leçon (IDEA-025).
// Fichier uploadé : <video> natif servi par l'API (contrôle d'accès + Range),
// reprise là où l'élève s'était arrêté, position sauvegardée toutes les 10 s.
// Lien externe : intégration YouTube/Vimeo (sans reprise).
import { useEffect, useRef } from "react";
import { useSaveVideoPositionMutation } from "../../slices/academyApiSlice";

// Convertit une URL YouTube/Vimeo publique en URL d'intégration.
const toEmbedUrl = (url) => {
  const youtube = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url.includes("/embed/") || url.includes("player.") ? url : null;
};

const LessonVideo = ({ video, startAt = 0, slug, index }) => {
  const videoRef = useRef(null);
  const [savePosition] = useSaveVideoPositionMutation();
  const lastSavedRef = useRef(startAt);

  // Sauvegarde périodique + à la fermeture (fichiers uploadés uniquement).
  useEffect(() => {
    if (video.kind !== "file") return undefined;
    const save = () => {
      const seconds = Math.floor(videoRef.current?.currentTime || 0);
      if (Math.abs(seconds - lastSavedRef.current) >= 5) {
        lastSavedRef.current = seconds;
        savePosition({ slug, index, seconds });
      }
    };
    const timer = setInterval(save, 10000);
    return () => {
      clearInterval(timer);
      save();
    };
  }, [video.kind, slug, index, savePosition]);

  if (video.kind === "file") {
    return (
      <div className="dl-lesson__video">
        <video
          ref={videoRef}
          src={video.src}
          controls
          controlsList="nodownload"
          preload="metadata"
          onLoadedMetadata={() => {
            if (startAt > 3 && videoRef.current) {
              videoRef.current.currentTime = startAt;
            }
          }}
        />
      </div>
    );
  }

  const embed = toEmbedUrl(video.src);
  if (!embed) return null;
  return (
    <div className="dl-lesson__video dl-lesson__video--embed">
      <iframe
        src={embed}
        title="Vidéo de la leçon"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};

export default LessonVideo;
