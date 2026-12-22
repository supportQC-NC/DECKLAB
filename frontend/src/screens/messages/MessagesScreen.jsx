// screens/messages/MessagesScreen.jsx — messagerie professionnelle (DEC-028).
// Liste des conversations + fil actif, rafraîchissement automatique (polling).
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { RiSendPlaneFill } from "react-icons/ri";
import {
  useGetMyConversationsQuery,
  useGetConversationMessagesQuery,
  useSendMessageMutation,
} from "../../slices/messagesApiSlice";
import "./Messages.scss";

const MessagesScreen = () => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "fr").startsWith("fr") ? "fr-FR" : "en-GB";
  const { userInfo } = useSelector((state) => state.auth);
  const [params, setParams] = useSearchParams();
  const activeId = params.get("c");

  const { data: conversations } = useGetMyConversationsQuery(undefined, {
    pollingInterval: 15000,
  });
  const { data: messages } = useGetConversationMessagesQuery(activeId, {
    skip: !activeId,
    pollingInterval: 8000,
  });
  const [sendMessage, { isLoading: sending }] = useSendMessageMutation();

  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  const other = (conversation) =>
    conversation.participants.find((p) => p._id !== userInfo?._id) || {};

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await sendMessage({ id: activeId, text }).unwrap();
      setText("");
    } catch {
      // l'erreur réapparaîtra au prochain envoi
    }
  };

  const active = conversations?.find((c) => c._id === activeId);

  return (
    <div className="dl-messages container">
      <h1 className="dl-admin-page__title" style={{ marginBottom: 18 }}>
        {t("messages.title")}
      </h1>

      <div className="dl-messages__layout">
        {/* ===== Conversations ===== */}
        <aside className="dl-messages__list">
          {!conversations?.length && (
            <p className="dl-tool__hint">{t("messages.empty")}</p>
          )}
          {conversations?.map((conversation) => {
            const peer = other(conversation);
            return (
              <button
                key={conversation._id}
                type="button"
                className={`dl-messages__item${activeId === conversation._id ? " is-active" : ""}`}
                onClick={() => setParams({ c: conversation._id })}
              >
                <strong>
                  {peer.profile?.artistName || peer.name}
                  {conversation.unread > 0 && (
                    <span className="dl-messages__badge">{conversation.unread}</span>
                  )}
                </strong>
                <span className="dl-messages__gig">{conversation.gig?.title}</span>
                {conversation.lastMessageText && (
                  <span className="dl-messages__preview">{conversation.lastMessageText}</span>
                )}
              </button>
            );
          })}
        </aside>

        {/* ===== Fil ===== */}
        <section className="dl-messages__thread">
          {!activeId ? (
            <p className="dl-tool__hint" style={{ margin: "auto" }}>
              {t("messages.pick")}
            </p>
          ) : (
            <>
              <header className="dl-messages__head">
                {active && (
                  <>
                    <strong>{other(active).profile?.artistName || other(active).name}</strong>
                    <span className="dl-messages__gig">{active.gig?.title}</span>
                  </>
                )}
              </header>
              <div className="dl-messages__scroll">
                {messages?.map((message) => (
                  <div
                    key={message._id}
                    className={`dl-messages__bubble${
                      message.sender === userInfo?._id ? " is-mine" : ""
                    }`}
                  >
                    <p>{message.text}</p>
                    <time>
                      {new Date(message.createdAt).toLocaleString(lang, {
                        day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
                      })}
                    </time>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <form className="dl-messages__compose" onSubmit={submit}>
                <input
                  type="text"
                  placeholder={t("messages.placeholder")}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={2000}
                />
                <button type="submit" disabled={sending || !text.trim()} aria-label={t("messages.send")}>
                  <RiSendPlaneFill />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default MessagesScreen;
