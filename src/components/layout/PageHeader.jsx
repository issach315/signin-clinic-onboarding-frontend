export function PageHeader({ title, subtitle }) {
  return (
    <div className="mb-1">
      <div className="head">
        <div className="logo">SGN</div>
        <h1 className="h1">{title}</h1>
      </div>
      {subtitle && <p className="sub">{subtitle}</p>}
    </div>
  );
}
