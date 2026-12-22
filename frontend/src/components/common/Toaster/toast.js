// Émetteur de toasts (DEC-029) : utilisable partout sans contexte React.
export const toast = (message, type = "success") => {
  window.dispatchEvent(new CustomEvent("dl-toast", { detail: { message, type } }));
};
