export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div className="wrap"><h1>{title}</h1>{children && <p className="lead">{children}</p>}</div>
    </div>
  );
}
