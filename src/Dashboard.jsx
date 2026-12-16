import useCollection from "../useCollection";

export default function Dashboard() {
  const sims = useCollection("sims");
  const packages = useCollection("packages");
  const today = new Date().toISOString().slice(0, 10);

  const stats = [
    ["Total SIMs", sims.length],
    ["Active SIMs", sims.filter((s) => s.status === "Active").length],
    ["Blocked SIMs", sims.filter((s) => s.status === "Blocked").length],
    ["Packages", packages.length],
    ["Active subscriptions", sims.filter((s) => s.packageId && s.expiresOn >= today).length],
  ];

  return (
    <div className="row g-3">
      {stats.map(([label, value]) => (
        <div className="col-6 col-md-4" key={label}>
          <div className="sim-card">
            <div className="display-6 fw-bold">{value}</div>
            <div>{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
