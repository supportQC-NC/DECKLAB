// components/reviews/Stars.jsx — étoiles d'avis (DEC-034).
// Affichage (value) ou saisie (onChange fourni) sur une échelle 1-5.
import { RiStarFill, RiStarLine } from "react-icons/ri";

const Stars = ({ value = 0, onChange, label }) => {
  const rounded = Math.round(value);

  if (!onChange) {
    return (
      <span className="dl-stars" aria-label={`${value}/5`}>
        {[1, 2, 3, 4, 5].map((i) =>
          i <= rounded ? (
            <RiStarFill key={i} aria-hidden="true" />
          ) : (
            <RiStarLine key={i} aria-hidden="true" className="dl-stars__empty" />
          )
        )}
      </span>
    );
  }

  return (
    <span className="dl-stars dl-stars--input" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i}/5`}
          onClick={() => onChange(value === i ? 0 : i)}
        >
          {i <= value ? (
            <RiStarFill aria-hidden="true" />
          ) : (
            <RiStarLine aria-hidden="true" className="dl-stars__empty" />
          )}
        </button>
      ))}
    </span>
  );
};

export default Stars;
