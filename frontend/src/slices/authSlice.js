// src/slices/authSlice.js
// État de session côté UI. Le JWT reste dans un cookie httpOnly (DEC-015) ;
// ici on ne garde que le profil public pour l'affichage (header, routes privées).
import { createSlice } from "@reduxjs/toolkit";

const stored = (() => {
  try {
    return JSON.parse(localStorage.getItem("decklab_user")) || null;
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: "auth",
  initialState: { userInfo: stored },
  reducers: {
    setCredentials: (state, action) => {
      state.userInfo = action.payload;
      try {
        localStorage.setItem("decklab_user", JSON.stringify(action.payload));
      } catch {
        // stockage indisponible (navigation privée…) : session UI non persistée
      }
    },
    clearCredentials: (state) => {
      state.userInfo = null;
      try {
        localStorage.removeItem("decklab_user");
      } catch {
        // rien à nettoyer
      }
    },
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
