// screens/tools/StemsTool.jsx — séparation de stems par IA serveur (DEC-031).
// Upload → file d'attente Demucs → suivi de progression → écoute/téléchargement.
// Réservé aux connectés (route privée) ; quota 3/jour, stems supprimés à 24 h.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  RiMusic2Line,
  RiDeleteBin6Line,
  RiDownload2Line,
  RiLoader4Line,
} from "react-icons/ri";
import {
  useListStemJobsQuery,
  useCreateStemJobMutation,
  useDeleteStemJobMutation,
} from "../../slices/stemsApiSlice";
import ToolLayout from "./ToolLayout";
import { CreditsBar } from "../../components/credits/CreditsPanel";

const MAX_SIZE = 50 * 1024 * 1024;
const ACCEPT = ".mp3,.wav,.flac,.ogg,audio/mpeg,audio/wav,audio/flac,audio/ogg";
const ACTIVE = ["queued", "processing"];

const StemsTool = () => {
  const { t, i18n } = useTranslation();
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [mode, setMode] = useState("four");
  const [error, setError] = useState(null);

  // Polling tant qu'un job est en file ou en cours de traitement.
  const [polling, setPolling] = useState(false);
  const { data: jobs = [] } = useListStemJobsQuery(undefined, {
    pollingInterval: polling ? 4000 : 0,
  });
  useEffect(() => {
    setPolling(jobs.some((j) => ACTIVE.includes(j.status)));
  }, [jobs]);

  const [createJob, { isLoading: isSending }] = useCreateStemJobMutation();
  const [deleteJob] = useDeleteStemJobMutation();

  const pickFile = (f) => {
    if (!f) return;
    setError(null);
    if (f.size > MAX_SIZE) {
      setFile(null);
      setError(t("tools.stems.tooBig"));
      return;
    }
    setFile(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file || isSending) return;
    setError(null);
    const formData = new FormData();
    formData.append("track", file);
    formData.append("mode", mode);
    try {
      await createJob(formData).unwrap();
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const fmtDate = (d) =>
    new Date(d).toLocaleString(i18n.language === "fr" ? "fr-FR" : "en-GB", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <ToolLayout titleKey="tools.items.stems.title" hintKey="tools.stems.hint">
      <CreditsBar action="stems" />
      <form onSubmit={submit} className="dl-stems__form">
        <div className="dl-filepicker">
          <button
            type="button"
            className="dl-filepicker__zone"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pickFile(e.dataTransfer.files?.[0]);
            }}
          >
            <RiMusic2Line aria-hidden="true" />
            <span>{file ? file.name : t("tools.stems.drop")}</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            hidden
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
        </div>

        <div className="dl-tool__field">
          <label htmlFor="stems-mode">{t("tools.stems.mode")}</label>
          <select
            id="stems-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value="four">{t("tools.stems.modeFour")}</option>
            <option value="two">{t("tools.stems.modeTwo")}</option>
          </select>
        </div>

        <button
          type="submit"
          className="dl-tool__big-btn"
          disabled={!file || isSending}
        >
          {isSending ? t("tools.stems.sending") : t("tools.stems.submit")}
        </button>

        <p className="dl-tool__hint">{t("tools.stems.notice")}</p>
        {error && <p className="dl-admin-page__error">{error}</p>}
      </form>

      <div className="dl-stems__jobs">
        <h2 className="dl-stems__jobs-title">{t("tools.stems.jobs")}</h2>
        {jobs.length === 0 && (
          <p className="dl-tool__hint">{t("tools.stems.emptyJobs")}</p>
        )}
        {jobs.map((job) => (
          <article key={job._id} className="dl-stems__job">
            <header className="dl-stems__job-head">
              <div>
                <strong>{job.originalName}</strong>
                <span className="dl-stems__job-meta">
                  {fmtDate(job.createdAt)} ·{" "}
                  {job.mode === "two"
                    ? t("tools.stems.modeTwo")
                    : t("tools.stems.modeFour")}
                </span>
              </div>
              {!ACTIVE.includes(job.status) && (
                <button
                  type="button"
                  className="dl-stems__delete"
                  title={t("tools.stems.delete")}
                  onClick={() => deleteJob(job._id)}
                >
                  <RiDeleteBin6Line aria-hidden="true" />
                </button>
              )}
            </header>

            {ACTIVE.includes(job.status) && (
              <div className="dl-stems__progress-wrap">
                <span className="dl-stems__status">
                  <RiLoader4Line
                    aria-hidden="true"
                    className="dl-stems__spin"
                  />{" "}
                  {t(`tools.stems.status.${job.status}`)}
                  {job.status === "processing" ? ` — ${job.progress} %` : ""}
                </span>
                <div
                  className="dl-stems__progress"
                  role="progressbar"
                  aria-valuenow={job.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <i style={{ width: `${job.progress}%` }} />
                </div>
              </div>
            )}

            {job.status === "error" && (
              <p className="dl-admin-page__error">
                {job.error || t("tools.stems.status.error")}
              </p>
            )}

            {job.status === "done" && (
              <>
                <ul className="dl-stems__list">
                  {job.stems.map((name) => (
                    <li key={name} className="dl-stems__stem">
                      <span className="dl-stems__stem-name">
                        {t(`tools.stems.names.${name}`, name)}
                      </span>
                      <audio
                        controls
                        preload="none"
                        src={`/api/stems/${job._id}/files/${name}`}
                      />
                      <a
                        className="dl-stems__download"
                        href={`/api/stems/${job._id}/files/${name}?download=1`}
                      >
                        <RiDownload2Line aria-hidden="true" />{" "}
                        {t("tools.stems.download")}
                      </a>
                    </li>
                  ))}
                </ul>
                {job.expiresAt && (
                  <p className="dl-tool__hint">
                    {t("tools.stems.expires", { date: fmtDate(job.expiresAt) })}
                  </p>
                )}
              </>
            )}
          </article>
        ))}
      </div>
    </ToolLayout>
  );
};

export default StemsTool;
