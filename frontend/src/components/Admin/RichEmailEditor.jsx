// components/admin/RichEmailEditor.jsx — éditeur d'e-mail VISUEL (DEC-052).
// Pensé pour un non-développeur : barre d'outils (titres, gras, listes,
// liens, images, bouton d'action, séparateur), édition directe type
// traitement de texte (contentEditable, zéro dépendance) et aperçu en direct
// dans le gabarit e-mail DeckLab.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  RiBold,
  RiItalic,
  RiUnderline,
  RiH2,
  RiListUnordered,
  RiLinkM,
  RiImageAddLine,
  RiSeparator,
  RiAlignCenter,
  RiAlignLeft,
  RiFormatClear,
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
  RiCheckboxBlankCircleFill,
} from "react-icons/ri";
import "./RichEmailEditor.scss";

// Gabarit e-mail DeckLab (charte Néon Club — même design que les e-mails
// automatiques côté serveur : utils/emailLayout.js) : fond #06040B, wordmark,
// barre néon, carte #0D0917, tableaux HTML (compatibilité clients mail).
// Le lien de désinscription est ajouté automatiquement par le serveur.
export const wrapEmailHtml = (inner) => `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#06040B;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#06040B" style="background:#06040B;">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
      <tr><td align="center" style="padding:0 8px 16px;font-family:Arial,Helvetica,sans-serif;">
        <span style="font-size:26px;font-weight:bold;letter-spacing:4px;color:#F4EFFB;">DECK<span style="color:#A24BFF;">LAB</span></span>
      </td></tr>
      <tr><td style="padding:0 8px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td height="4" width="34%" bgcolor="#8B2FF5" style="font-size:0;line-height:0;">&nbsp;</td>
          <td height="4" width="33%" bgcolor="#A24BFF" style="font-size:0;line-height:0;">&nbsp;</td>
          <td height="4" width="33%" bgcolor="#E879F9" style="font-size:0;line-height:0;">&nbsp;</td>
        </tr></table>
      </td></tr>
      <tr><td style="padding:16px 8px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0D0917" style="background:#0D0917;border:1px solid #3a2a5c;border-radius:16px;">
          <tr><td style="padding:30px 28px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#CAC2E0;">
            ${inner}
          </td></tr>
        </table>
      </td></tr>
      <tr><td align="center" style="padding:20px 10px 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#8d84a8;">
        DeckLab — la plateforme internationale des DJs et des lieux qui les font jouer.
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;

const BUTTON_HTML = (label, url) =>
  `<p style="text-align:center;margin:22px 0;"><a href="${url}" style="display:inline-block;background:#8b2ff5;color:#ffffff;font-weight:bold;text-decoration:none;padding:13px 30px;border-radius:10px;">${label}</a></p><p></p>`;

const RichEmailEditor = ({ value, onChange }) => {
  const { t } = useTranslation();
  const editorRef = useRef(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);

  // Contenu posé UNE fois (et au retour d'aperçu) : lier innerHTML à chaque
  // rendu ferait sauter le curseur à chaque frappe.
  useEffect(() => {
    if (!showPreview && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPreview]);

  // Changement EXTERNE de valeur (ex. choix d'un modèle de campagne) : on met
  // à jour l'éditeur seulement s'il n'a pas le focus — jamais pendant la frappe.
  useEffect(() => {
    const el = editorRef.current;
    if (el && document.activeElement !== el && el.innerHTML !== (value || "")) {
      el.innerHTML = value || "";
    }
  }, [value]);

  const emit = () => onChange(editorRef.current?.innerHTML || "");

  // execCommand est ancien mais universellement supporté — idéal sans dépendance.
  const exec = (command, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  const insertLink = () => {
    const url = window.prompt(t("newsletter.editor.linkPrompt"), "https://");
    if (url) exec("createLink", url);
  };

  const insertImage = () => {
    const url = window.prompt(t("newsletter.editor.imagePrompt"), "https://");
    if (!url) return;
    exec(
      "insertHTML",
      `<img src="${url}" alt="" style="max-width:100%;border-radius:10px;margin:10px 0;" />`
    );
  };

  const insertButton = () => {
    const label = window.prompt(t("newsletter.editor.buttonLabelPrompt"), "Découvrir");
    if (!label) return;
    const url = window.prompt(t("newsletter.editor.linkPrompt"), "https://");
    if (!url) return;
    exec("insertHTML", BUTTON_HTML(label, url));
  };

  const tools = [
    { icon: RiArrowGoBackLine, title: t("newsletter.editor.undo"), run: () => exec("undo") },
    { icon: RiArrowGoForwardLine, title: t("newsletter.editor.redo"), run: () => exec("redo") },
    { divider: true },
    { icon: RiH2, title: t("newsletter.editor.heading"), run: () => exec("formatBlock", "<h2>") },
    { icon: RiBold, title: t("newsletter.editor.bold"), run: () => exec("bold") },
    { icon: RiItalic, title: t("newsletter.editor.italic"), run: () => exec("italic") },
    { icon: RiUnderline, title: t("newsletter.editor.underline"), run: () => exec("underline") },
    {
      icon: RiCheckboxBlankCircleFill,
      title: t("newsletter.editor.accent"),
      run: () => exec("foreColor", "#8b2ff5"),
      accent: true,
    },
    { divider: true },
    { icon: RiListUnordered, title: t("newsletter.editor.list"), run: () => exec("insertUnorderedList") },
    { icon: RiAlignLeft, title: t("newsletter.editor.alignLeft"), run: () => exec("justifyLeft") },
    { icon: RiAlignCenter, title: t("newsletter.editor.alignCenter"), run: () => exec("justifyCenter") },
    { divider: true },
    { icon: RiLinkM, title: t("newsletter.editor.link"), run: insertLink },
    { icon: RiImageAddLine, title: t("newsletter.editor.image"), run: insertImage },
    {
      label: t("newsletter.editor.button"),
      title: t("newsletter.editor.buttonTitle"),
      run: insertButton,
    },
    { icon: RiSeparator, title: t("newsletter.editor.divider"), run: () => exec("insertHorizontalRule") },
    { divider: true },
    { icon: RiFormatClear, title: t("newsletter.editor.clear"), run: () => exec("removeFormat") },
  ];

  // Palette d'émojis (insertion au curseur, zéro dépendance).
  const EMOJIS = [
    "🎧", "🎶", "🎵", "🔥", "🚀", "✨", "💜", "🏆", "🎛️", "📀",
    "🎚️", "🔊", "🥳", "😎", "👏", "🙌", "💡", "📣", "🗓️", "🎁",
    "⭐", "⚡", "🌍", "❤️", "👉", "✅", "⏰", "🎉",
  ];

  return (
    <div className="dl-remail">
      <div className="dl-remail__toolbar" role="toolbar">
        {tools.map((tool, index) =>
          tool.divider ? (
            <span key={index} className="dl-remail__sep" aria-hidden="true" />
          ) : (
            <button
              key={index}
              type="button"
              title={tool.title}
              aria-label={tool.title}
              className={tool.accent ? "is-accent" : ""}
              onMouseDown={(e) => e.preventDefault()} // garde la sélection
              onClick={tool.run}
            >
              {tool.icon ? <tool.icon aria-hidden="true" /> : <strong>{tool.label}</strong>}
            </button>
          )
        )}
        <button
          type="button"
          title={t("newsletter.editor.emoji")}
          aria-label={t("newsletter.editor.emoji")}
          className={showEmojis ? "is-accent" : ""}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setShowEmojis((s) => !s)}
        >
          <span aria-hidden="true">😀</span>
        </button>
        <button
          type="button"
          className={`dl-remail__preview-toggle${showPreview ? " is-on" : ""}`}
          onClick={() => setShowPreview((s) => !s)}
        >
          {showPreview ? t("newsletter.editor.editMode") : t("newsletter.editor.preview")}
        </button>
      </div>

      {/* ===== Palette d'émojis ===== */}
      {showEmojis && !showPreview && (
        <div className="dl-remail__emojis" role="listbox" aria-label={t("newsletter.editor.emoji")}>
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => exec("insertText", emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {!showPreview ? (
        <div
          ref={editorRef}
          className="dl-remail__editor"
          contentEditable
          suppressContentEditableWarning
          data-placeholder={t("newsletter.editor.placeholder")}
          onInput={emit}
          onBlur={emit}
        />
      ) : (
        <iframe
          className="dl-remail__frame"
          title={t("newsletter.editor.preview")}
          srcDoc={wrapEmailHtml(value || `<p>${t("newsletter.editor.placeholder")}</p>`)}
        />
      )}

      <p className="dl-remail__hint">{t("newsletter.editor.hint")}</p>
    </div>
  );
};

export default RichEmailEditor;
