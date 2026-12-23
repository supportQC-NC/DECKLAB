import mongoose from "mongoose";

// Vote au concours (DEC-050) : UN vote par utilisateur et par concours,
// déplaçable vers une autre participation.
const contestVoteSchema = new mongoose.Schema(
  {
    contest: { type: mongoose.Schema.Types.ObjectId, ref: "Contest", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    entry: { type: mongoose.Schema.Types.ObjectId, ref: "ContestEntry", required: true },
  },
  { timestamps: true }
);

contestVoteSchema.index({ contest: 1, user: 1 }, { unique: true });

const ContestVote = mongoose.model("ContestVote", contestVoteSchema);
export default ContestVote;
