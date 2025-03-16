function DashboardCard({ header, title, subTitle }) {
  return (
    <div className="card">
      <div className="media-content">
        <p className="subtitle is-6">{header}</p>
        <p className="title">{title}</p>
        <p className="subtitle is-6">{subTitle}</p>
      </div>
    </div>
  );
}

export default DashboardCard;
