import mongoose from "mongoose";

// Publication du réseau social DJ (IDEA-030) : texte, lien optionnel,
// sondage optionnel (réservé aux comptes payants), visibilité amis/public.
const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    text: {
      type: String,
      required: [true, "Le texte est requis"],
      trim: true,
      maxlength: [1000, "1000 caractères maximum"],
    },
    link: { type: String, trim: true, maxlength: 300 },
    image: String, // /uploads/posts/… (photo jointe à la publication)
    // "friends" : visible de mes amis acceptés (partage privé) ; "public" :
    // visible de toute la communauté connectée.
    visibility: { type: String, enum: ["friends", "public"], default: "friends" },
    // Sondage : 2 à 4 options ; un vote par utilisateur (modifiable).
    pollOptions: {
      type: [{ type: String, trim: true, maxlength: 80 }],
      default: [],
      validate: {
        validator: (v) => v.length === 0 || (v.length >= 2 && v.length <= 4),
        message: "Un sondage comporte 2 à 4 options",
      },
    },
    pollVotes: {
      type: [
        {
          _id: false,
          user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
          option: { type: Number, required: true, min: 0 },
        },
      ],
      default: [],
    },
    likes: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    // Commentaires (réseau social complet) — ouverts à tous les connectés.
    comments: {
      type: [
        {
          user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
          text: { type: String, required: true, trim: true, maxlength: 300 },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
      validate: {
        validator: (v) => v.length <= 200,
        message: "200 commentaires maximum par publication",
      },
    },
  },
  { timestamps: true }
);

postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ visibility: 1, createdAt: -1 });

const Post = mongoose.model("Post", postSchema);
export default Post;
