interface PageHeaderProps {
  title: string;
  children?: React.ReactNode;
}

export default function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="seitenkopf rahmen">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}
