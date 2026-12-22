// components/common/SectionTitle/SectionTitle.jsx
// En-tête de section : eyebrow mono + titre Audiowide + description.
import SoonBadge from "../SoonBadge/SoonBadge";
import "./SectionTitle.scss";

const SectionTitle = ({ eyebrow, title, desc, soon = false, align = "left" }) => (
  <header className={`dl-section-title dl-section-title--${align}`}>
    {eyebrow && <span className="dl-section-title__eyebrow">{eyebrow}</span>}
    <h2 className="dl-section-title__heading">
      {title}
      {soon && <SoonBadge />}
    </h2>
    {desc && <p className="dl-section-title__desc">{desc}</p>}
  </header>
);

export default SectionTitle;
