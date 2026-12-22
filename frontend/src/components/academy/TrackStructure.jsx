// components/academy/TrackStructure.jsx — schéma visuel de structure de
// morceau (DEC-029). Rendu depuis un bloc ```structure dans le markdown des
// leçons : « nom | mesures | énergie(0-10) » par ligne, "# Titre" pour nommer
// une piste, "==" pour empiler une seconde piste (alignement deck A / deck B),
// nom "." pour un espaceur invisible (décalage temporel).
import "./TrackStructure.scss";

const parse = (spec) => {
  const tracks = [{ label: null, segments: [] }];
  spec.trim().split("\n").forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) return;
    if (line === "==") {
      tracks.push({ label: null, segments: [] });
      return;
    }
    if (line.startsWith("# ")) {
      tracks[tracks.length - 1].label = line.slice(2);
      return;
    }
    const [name, bars, energy] = line.split("|").map((part) => part.trim());
    tracks[tracks.length - 1].segments.push({
      name,
      bars: Number(bars) || 8,
      energy: Math.min(10, Math.max(0, Number(energy) || 0)),
      spacer: name === ".",
    });
  });
  return tracks;
};

// Couleur du bloc selon l'énergie : violet profond → magenta néon.
const color = (energy) => {
  const t = energy / 10;
  return `linear-gradient(180deg,
    hsl(${282 + t * 28}, ${55 + t * 35}%, ${38 + t * 22}%),
    hsl(${268 + t * 20}, ${50 + t * 30}%, ${24 + t * 14}%))`;
};

const TrackStructure = ({ spec }) => {
  const tracks = parse(spec);
  const maxBars = Math.max(
    ...tracks.map((track) => track.segments.reduce((sum, s) => sum + s.bars, 0)),
    1
  );

  return (
    <div className="dl-structure">
      <div className="dl-structure__scroll">
        {tracks.map((track, trackIndex) => (
          <div key={trackIndex} className="dl-structure__track">
            {track.label && <p className="dl-structure__label">{track.label}</p>}
            <div className="dl-structure__row">
              {track.segments.map((segment, segmentIndex) =>
                segment.spacer ? (
                  <div
                    key={segmentIndex}
                    className="dl-structure__spacer"
                    style={{ width: `${(segment.bars / maxBars) * 100}%` }}
                  />
                ) : (
                  <div
                    key={segmentIndex}
                    className="dl-structure__segment"
                    style={{ width: `${(segment.bars / maxBars) * 100}%` }}
                  >
                    <div
                      className="dl-structure__block"
                      style={{
                        height: `${22 + segment.energy * 7.8}%`,
                        background: color(segment.energy),
                      }}
                    >
                      <span className="dl-structure__bars">{segment.bars}</span>
                    </div>
                    <span className="dl-structure__name">{segment.name}</span>
                  </div>
                )
              )}
            </div>
          </div>
        ))}
        <p className="dl-structure__legend">
          largeur = mesures &nbsp;·&nbsp; hauteur &amp; couleur = énergie
        </p>
      </div>
    </div>
  );
};

export default TrackStructure;
