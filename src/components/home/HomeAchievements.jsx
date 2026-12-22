import HomeSection from "./HomeSection";

function readScore(certificate) {
  const [scored, total] = String(certificate.attempts?.[0]?.score || "").split("/").map(Number);
  return total > 0 && Number.isFinite(scored) ? { scored, total, share: scored / total } : null;
}

export default function HomeAchievements({ copy, certificates, onNavigate }) {
  const rows = certificates.map((certificate) => ({ certificate, score: readScore(certificate) })).filter((row) => row.score);
  if (!rows.length) return null;
  return (
    <HomeSection id="achievements" title={copy.achievementsTitle} note={copy.achievementsNote} form="layers">
      <ul className="folio-results">
        {rows.map(({ certificate, score }) => {
          const href = `/certificates/${certificate.slug}`;
          return (
            <li key={certificate.slug} className="folio-wipe">
              <a href={href} onClick={(event) => onNavigate(event, href)}>
                <span className="folio-result-title" data-shared-title>{certificate.courseTitle}</span>
                <span className="folio-result-score">{score.scored} out of {score.total}</span>
                <span className="folio-result-bar" aria-hidden="true"><span style={{ "--share": score.share }} /></span>
              </a>
            </li>
          );
        })}
      </ul>
      <a className="folio-button" href="/certificates" onClick={(event) => onNavigate(event, "/certificates")}>{copy.achievementsAction}</a>
    </HomeSection>
  );
}
