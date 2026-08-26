import {
  CheckCircle2,
  XCircle,
  CalendarDays,
  UserRound
} from "lucide-react";

function BatchTable({
  batches,
  onRelease,
  onReject,
  processing
}) {
  if (!batches.length) {
    return (
      <div className="empty-state">
        <CheckCircle2 size={42} />
        <h3>No batches on quality hold</h3>
        <p>
          All inspected batches are currently available
          for warehouse processing.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="desktop-table">
        <table>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Part</th>
              <th>Quantity</th>
              <th>Hold Date</th>
              <th>Reason</th>
              <th>Inspector</th>
              <th>Days on Hold</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {batches.map((batch) => {
              const critical = batch.daysOnHold > 10;

              return (
                <tr
                  key={batch.batchId}
                  className={critical ? "critical-row" : ""}
                >
                  <td>
                    <span className="batch-id">
                      {batch.batchId}
                    </span>
                  </td>

                  <td>
                    <strong className="part-name">
                      {batch.part}
                    </strong>
                  </td>

                  <td>
                    <span className="quantity">
                      {Number(batch.qty).toLocaleString()}
                    </span>
                  </td>

                  <td>
                    <div className="date-cell">
                      <CalendarDays size={15} />
                      {new Date(batch.holdDate).toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric"
                        }
                      )}
                    </div>
                  </td>

                  <td>
                    <span className="reason">
                      {batch.reason}
                    </span>
                  </td>

                  <td>
                    <div className="inspector">
                      <UserRound size={15} />
                      {batch.inspector}
                    </div>
                  </td>

                  <td>
                    <span
                      className={`days ${
                        critical ? "critical" : ""
                      }`}
                    >
                      {batch.daysOnHold} days
                    </span>
                  </td>

                  <td>
                    <div className="actions">
                      <button
                        className="release-btn"
                        disabled={processing === batch.batchId}
                        onClick={() =>
                          onRelease(batch.batchId)
                        }
                      >
                        <CheckCircle2 size={15} />
                        Release
                      </button>

                      <button
                        className="reject-btn"
                        disabled={processing === batch.batchId}
                        onClick={() =>
                          onReject(batch.batchId)
                        }
                      >
                        <XCircle size={15} />
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mobile-cards">
        {batches.map((batch) => {
          const critical = batch.daysOnHold > 10;

          return (
            <article
              className={`batch-card ${
                critical ? "critical-card" : ""
              }`}
              key={batch.batchId}
            >
              <div className="batch-card-header">
                <span className="batch-id">
                  {batch.batchId}
                </span>

                <span
                  className={`days ${
                    critical ? "critical" : ""
                  }`}
                >
                  {batch.daysOnHold} days
                </span>
              </div>

              <div className="mobile-part">
                {batch.part}
              </div>

              <div className="mobile-info-grid">
                <div>
                  <span>Quantity</span>
                  <strong>{batch.qty}</strong>
                </div>

                <div>
                  <span>Hold Date</span>
                  <strong>
                    {new Date(
                      batch.holdDate
                    ).toLocaleDateString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Inspector</span>
                  <strong>{batch.inspector}</strong>
                </div>

                <div>
                  <span>Reason</span>
                  <strong>{batch.reason}</strong>
                </div>
              </div>

              <div className="mobile-actions">
                <button
                  className="release-btn"
                  disabled={processing === batch.batchId}
                  onClick={() =>
                    onRelease(batch.batchId)
                  }
                >
                  <CheckCircle2 size={16} />
                  Release
                </button>

                <button
                  className="reject-btn"
                  disabled={processing === batch.batchId}
                  onClick={() =>
                    onReject(batch.batchId)
                  }
                >
                  <XCircle size={16} />
                  Reject
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export default BatchTable;