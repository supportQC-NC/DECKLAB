// components/common/Button/Button.jsx
// Bouton de la charte : primary (violet + halo), secondary (contour magenta),
// ghost (lien discret). Rend un <Link> si `to` est fourni (navigation SPA),
// un <a> si `href` est fourni (ancres), un <button> sinon.
import { Link } from "react-router-dom";
import "./Button.scss";

const Button = ({ variant = "primary", href, to, children, ...rest }) => {
  const className = `dl-btn dl-btn--${variant}`;

  if (to) {
    return (
      <Link className={className} to={to} {...rest}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a className={className} href={href} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={className} {...rest}>
      {children}
    </button>
  );
};

export default Button;
