import mongoose from "mongoose";

// Conversation professionnelle à deux (DEC-028), ancrée au contexte booking.
const conversationSchema = new mongoose.Schema(
  {
    participants: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      validate: { validator: (v) => v.length === 2, message: "Deux participants" },
    },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gig" },
    lastMessageAt: Date,
    lastMessageText: String,
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1, gig: 1 });

const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation;
