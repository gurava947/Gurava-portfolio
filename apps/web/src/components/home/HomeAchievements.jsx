import HomeSection from "./HomeSection";

function readScore(certificate) {
  const [scored, total] = String(certificate.attempts?.[0]?.score || "").split("/").map(Number);
  return total > 0 && Number.isFinite(scored) ? { scored, total, share: scored / total } : null;
}

// How many certificates there are, on a medal that hangs from the top of the panel.
function Medal({ count, action, onNavigate }) {
  return (
    <a className="medal" href="/certificates" onClick={(event) => onNavigate(event, "/certificates")}>
      <span className="medal-disc">
        <strong>{count}</strong> certificates
      </span>
      <span className="medal-action">{action}</span>
    </a>
  );
}

// The scores as rows of small lights. Each row has fifty, and as many are lit as the score earned, so a
// row that is not full can be seen at once.
export default function HomeAchievements({ copy, certificates, onNavigate }) {
  const rows = certificates.map((certificate) => ({ certificate, score: readScore(certificate) })).filter((row) => row.score);
  if (!rows.length) return null;
  return (
    <HomeSection id="achievements" title={copy.achievementsTitle} note={copy.achievementsNote} form="chart">
      <div className="score-panel">
        <Medal count={certificates.length} action={copy.achievementsAction} onNavigate={onNavigate} />
        <ul className="score-list">
          {rows.map(({ certificate, score }) => {
            const href = `/certificates/${certificate.slug}`;
            return (
              <li key={certificate.slug}>
                <a href={href} onClick={(event) => onNavigate(event, href)}>
                  <span className="score-number"><strong>{score.scored}</strong> out of {score.total}</span>
                  <span className="score-title" data-shared-title>{certificate.courseTitle}</span>
                  <span className="score-lights folio-wipe" aria-hidden="true" style={{ "--share": score.share }}><i /></span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </HomeSection>
  );
}
