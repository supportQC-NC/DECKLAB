// screens/tools/FilePicker.jsx — sélecteur de fichier audio commun aux outils.
// Décode localement (rien n'est envoyé au serveur) et remonte l'AudioBuffer.
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { RiMusic2Line } from "react-icons/ri";
import { decodeAudioFile } from "../../utils/audio";

const FilePicker = ({ onLoaded }) => {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFile = async (file) => {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const buffer = await decodeAudioFile(file);
      setFileName(file.name);
      onLoaded(buffer, file);
    } catch {
      setError(t("tools.audio.decodeError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dl-filepicker">
      <button
        type="button"
        className="dl-filepicker__zone"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        <RiMusic2Line aria-hidden="true" />
        <span>
          {loading
            ? t("admin.loading")
            : fileName || t("tools.audio.dropHint")}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <p className="dl-tool__hint">{t("tools.audio.privacy")}</p>
      {error && <p className="dl-admin-page__error">{error}</p>}
    </div>
  );
};

export default FilePicker;
