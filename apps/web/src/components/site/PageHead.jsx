import "../../styles/page-head.css";
import Icon from "@portfolio/ui/Icon";

// The top of a page: what it is, in one heading and one sentence. The lines arrive one after another.
// `aside` stands beside the sentence and `children` come under both. `gridClassName` names the grid for
// the page layouts in Settings.
export default function PageHead({ title, accent, lead, back, onNavigate, className = "", gridClassName = "", aside, children }) {
  return (
    <section className={`lab-hero page-head ${className}`.trim()}>
      <div className="lab-workspace-wide">
        {back && (
          <a className="page-back" href={back.href} onClick={(event) => (back.onClick || onNavigate)?.(event, back.href)}>
            <Icon name="left" size={18} />
            {back.label}
          </a>
        )}
        <div className={`page-head-grid ${gridClassName}`.trim()}>
          <h1>
            <b className="page-head-line">{title}</b>
            {accent && <> <span className="page-head-line">{accent}</span></>}
          </h1>
          {lead && <p className="lab-hero-summary">{lead}</p>}
          {aside}
        </div>
        {children}
      </div>
    </section>
  );
}
