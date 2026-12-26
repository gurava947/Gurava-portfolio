import CertificateCard from "../CertificateCard";

// Every certificate as a picture card. Settings > Certificates on the home page chooses between this
// and the list of scores.
export default function HomeCertificates({ copy, cardCopy, certificates, fx, onNavigate }) {
  return (
    <section className="home-certificates-section" id="achievements" data-three3d-surface="certificates">
      <div className="container">
        <header className="home-section-heading">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h2 className="section-title">{copy.title}</h2>
          </div>
          <p className="section-note">{copy.note}</p>
        </header>
        <div className="lab-certificate-grid lab-home-certificate-grid">
          {certificates.map((certificate, index) => (
            <CertificateCard key={certificate.slug} certificate={certificate} copy={cardCopy} index={index} onNavigate={onNavigate} fx={fx} />
          ))}
        </div>
        <div className="home-featured-action">
          <a className="lab-button lab-button-secondary" href="/certificates" onClick={(event) => onNavigate(event, "/certificates")}>
            {copy.action} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
