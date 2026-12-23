// screens/ai/CoachScreen.jsx — Coach IA personnel (DEC-047).
// Chat avec un mentor DJ qui connaît la progression réelle de l'élève
// (formations, profil). Historique côté client, serveur sans état.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import { RiRobot2Line, RiSendPlaneFill } from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import { useDispatch } from "react-redux";
import { CreditsBar } from "../../components/credits/CreditsPanel";
import "../tools/Tools.scss";
import "./Coach.scss";

const coachApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    askCoach: builder.mutation({
      query: (body) => ({ url: "/api/ai/coach", method: "POST", body }),
      invalidatesTags: ["Credits"],
    }),
  }),
  overrideExisting: false,
});
const { useAskCoachMutation } = coachApi;

const CoachScreen = () => {
  const { t } = useTranslation();
  useDispatch(); // garde le store actif pour l'endpoint injecté
  const [askCoach, { isLoading }] = useAskCoachMutation();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const send = async (text) => {
    const message = (text || input).trim();
    if (!message || isLoading) return;
    setError(null);
    setInput("");
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { role: "user", content: message }]);
    try {
      const res = await askCoach({ message, history }).unwrap();
      setMessages((m) => [...m, { role: "assistant", content: res.reply }]);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const starters = [
    t("coach.starters.plan"),
    t("coach.starters.next"),
    t("coach.starters.stuck"),
  ];

  return (
    <div className="dl-tool container">
      <div className="dl-tool__card dl-coach">
        <h1 className="dl-tool__title">
          <RiRobot2Line aria-hidden="true" /> {t("coach.title")}
        </h1>
        <p className="dl-tool__hint">{t("coach.hint")}</p>
        <CreditsBar action="coach" />

        <div className="dl-coach__thread">
          {messages.length === 0 && (
            <div className="dl-coach__starters">
              {starters.map((starter) => (
                <button key={starter} type="button" onClick={() => send(starter)}>
                  {starter}
                </button>
              ))}
            </div>
          )}
          {messages.map((message, index) => (
            <div
              key={index}
              className={`dl-coach__msg dl-coach__msg--${message.role}`}
            >
              {message.role === "assistant" ? (
                <ReactMarkdown>{message.content}</ReactMarkdown>
              ) : (
                <p>{message.content}</p>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="dl-coach__msg dl-coach__msg--assistant is-typing">
              <p>{t("coach.thinking")}</p>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && <p className="dl-admin-page__error">{error}</p>}

        <form
          className="dl-coach__input"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            type="text"
            maxLength={2000}
            placeholder={t("coach.placeholder")}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={isLoading || !input.trim()} aria-label={t("coach.send")}>
            <RiSendPlaneFill aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default CoachScreen;
