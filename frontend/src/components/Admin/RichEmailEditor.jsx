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

// Gabarit e-mail DeckLab : fond clair (délivrabilité), accent violet,
// tableau HTML (compatibilité clients mail). Le lien de désinscription est
// ajouté automatiquement par le serveur pour chaque abonné.
export const wrapEmailHtml = (inner) => `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f3f0f9;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f0f9;padding:24px 12px;">
  <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
      <tr><td style="padding:0 8px 14px;font-family:Arial,Helvetica,sans-serif;">
        <span style="font-size:20px;font-weight:bold;color:#1c1326;letter-spacing:1px;">DECK<span style="color:#8b2ff5;">LAB</span></span>
      </td></tr>
      <tr><td style="background:#ffffff;border-radius:14px;border:1px solid #e6dff2;padding:28px 26px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#241b31;">
        ${inner}
      </td></tr>
      <tr><td style="padding:16px 8px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#8a7fa0;">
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

  // Contenu posé UNE fois (et au retour d'aperçu) : lier innerHTML à chaque
  // rendu ferait sauter le curseur à chaque frappe.
  useEffect(() => {
    if (!showPreview && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPreview]);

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
          className={`dl-remail__preview-toggle${showPreview ? " is-on" : ""}`}
          onClick={() => setShowPreview((s) => !s)}
        >
          {showPreview ? t("newsletter.editor.editMode") : t("newsletter.editor.preview")}
        </button>
      </div>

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
