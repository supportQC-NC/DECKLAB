import { translateError } from "../utils/errorTranslations.js";

// @desc    Handle 404 - Route not found
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// @desc    Global error handler
const errorHandler = (err, req, res, next) => {
  // Audit 2026-12-30 (§4.2) : un err.statusCode posé par un service
  // (creditService 402, trialService…) prime sur res.statusCode — les
  // contrôleurs n'ont plus à re-traduire à la main.
  let statusCode =
    err.statusCode || err.status || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;

  // Mongoose ObjectId invalide
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Ressource non trouvée";
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 400;
    message = "Cette valeur existe déjà";
  }

  // Erreurs bilingues (IDEA-052) : le frontend envoie sa langue via x-lang ;
  // les messages connus sont traduits, les autres restent en français.
  const lang = req.headers["x-lang"] || req.headers["accept-language"];
  res.status(statusCode).json({
    message: translateError(message, lang),
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

export { notFound, errorHandler };
