// screens/tools/ConverterTool.jsx — convertisseur audio (DEC-022) :
// décode MP3/OGG/FLAC/M4A… dans le navigateur, exporte en WAV PCM 16 bits.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import FilePicker from "./FilePicker";
import Button from "../../components/common/Button/Button";
import { audioBufferToWav, downloadBlob, baseName } from "../../utils/audio";

const ConverterTool = () => {
  const { t } = useTranslation();
  const [buffer, setBuffer] = useState(null);
  const [name, setName] = useState("audio");
  const [exporting, setExporting] = useState(false);

  const exportWav = () => {
    setExporting(true);
    setTimeout(() => {
      downloadBlob(audioBufferToWav(buffer), `${name}.wav`);
      setExporting(false);
    }, 30);
  };

  return (
    <ToolLayout titleKey="tools.items.converter.title" hintKey="tools.converter.hint">
      <FilePicker
        onLoaded={(buf, file) => {
          setBuffer(buf);
          setName(baseName(file.name));
        }}
      />

      {buffer && (
        <>
          <table>
            <tbody>
              <tr>
                <td>{t("tools.audio.duration")}</td>
                <td>{buffer.duration.toFixed(2)} s</td>
              </tr>
              <tr>
                <td>{t("tools.audio.sampleRate")}</td>
                <td>{buffer.sampleRate} Hz</td>
              </tr>
              <tr>
                <td>{t("tools.audio.channels")}</td>
                <td>{buffer.numberOfChannels === 1 ? "Mono" : "Stéréo"}</td>
              </tr>
            </tbody>
          </table>
          <Button variant="primary" onClick={exportWav} disabled={exporting}>
            {exporting ? t("admin.loading") : t("tools.converter.export")}
          </Button>
          <p className="dl-tool__hint">{t("tools.converter.mp3Note")}</p>
        </>
      )}
    </ToolLayout>
  );
};

export default ConverterTool;
