import {
  PackageSearch,
  AlertTriangle,
  Clock3,
  Boxes
} from "lucide-react";

function Stats({ batches }) {
  const totalQty = batches.reduce(
    (sum, batch) => sum + Number(batch.qty),
    0
  );

  const critical = batches.filter(
    (batch) => batch.daysOnHold > 10
  ).length;

  const oldest = batches.length
    ? Math.max(...batches.map((batch) => batch.daysOnHold))
    : 0;

  const cards = [
    {
      title: "Batches on Hold",
      value: batches.length,
      icon: PackageSearch,
      className: "blue"
    },
    {
      title: "Critical Holds",
      value: critical,
      icon: AlertTriangle,
      className: "red"
    },
    {
      title: "Oldest Hold",
      value: `${oldest}d`,
      icon: Clock3,
      className: "orange"
    },
    {
      title: "Units on Hold",
      value: totalQty.toLocaleString(),
      icon: Boxes,
      className: "green"
    }
  ];

  return (
    <section className="stats-grid">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div className="stat-card" key={card.title}>
            <div className={`stat-icon ${card.className}`}>
              <Icon size={21} />
            </div>

            <div className="stat-content">
              <span>{card.title}</span>
              <strong>{card.value}</strong>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default Stats;