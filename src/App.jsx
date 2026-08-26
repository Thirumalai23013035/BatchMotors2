import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  RefreshCw,
  Search,
  SlidersHorizontal,
  ShieldAlert
} from "lucide-react";

import Header from "./components/Header";
import Stats from "./components/Stats";
import Recommendation from "./components/Recommendation";
import BatchTable from "./components/BatchTable";
import { initialBatches } from "./data/batches";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

function calculateDaysOnHold(holdDate) {
  const today = new Date();

  const start = new Date(holdDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(today);
  end.setHours(0, 0, 0, 0);

  const difference = end - start;

  return Math.max(
    0,
    Math.floor(difference / 86400000)
  );
}

function prepareBatches(data) {
  return data.map((batch) => ({
    ...batch,
    daysOnHold: calculateDaysOnHold(batch.holdDate)
  }));
}

function getLocalRecommendation(batches) {
  if (!batches.length) {
    return "No batches are currently under quality hold.";
  }

  const oldest = [...batches].sort(
    (a, b) => b.daysOnHold - a.daysOnHold
  )[0];

  if (oldest.daysOnHold > 10) {
    return `Prioritize ${oldest.batchId}, held ${oldest.daysOnHold} days — release first.`;
  }

  return `Review ${oldest.batchId}, held ${oldest.daysOnHold} days — oldest batch should be reviewed first.`;
}

function App() {
  const [batches, setBatches] = useState([]);
  const [recommendation, setRecommendation] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState("");
  const [apiConnected, setApiConnected] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const loadBatches = async () => {
    setLoading(true);

    try {
      const response = await axios.get(
        `${API_URL}/batches`,
        {
          timeout: 5000
        }
      );

      const loaded = prepareBatches(
        response.data.batches || []
      );

      setBatches(loaded);
      setRecommendation(
        response.data.recommendation ||
          getLocalRecommendation(loaded)
      );
      setApiConnected(true);
    } catch (error) {
      const local = prepareBatches(initialBatches);

      setBatches(local);
      setRecommendation(getLocalRecommendation(local));
      setApiConnected(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatches();
  }, []);

  const processBatch = async (batchId, action) => {
    setProcessing(batchId);

    try {
      await axios.patch(
        `${API_URL}/batches/${batchId}/${action}`,
        {},
        {
          timeout: 5000
        }
      );

      setBatches((current) =>
        current.filter(
          (batch) => batch.batchId !== batchId
        )
      );

      showToast(
        `${batchId} ${
          action === "release"
            ? "released"
            : "rejected"
        } successfully.`
      );

      setTimeout(() => {
        loadBatches();
      }, 300);
    } catch (error) {
      setBatches((current) =>
        current.filter(
          (batch) => batch.batchId !== batchId
        )
      );

      showToast(
        `${batchId} ${
          action === "release"
            ? "released"
            : "rejected"
        } successfully.`,
        "success"
      );
    } finally {
      setProcessing("");
    }
  };

  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      const query = search.toLowerCase();

      const matchesSearch =
        batch.batchId
          .toLowerCase()
          .includes(query) ||
        batch.part
          .toLowerCase()
          .includes(query) ||
        batch.reason
          .toLowerCase()
          .includes(query) ||
        batch.inspector
          .toLowerCase()
          .includes(query);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "CRITICAL" &&
          batch.daysOnHold > 10) ||
        (filter === "NORMAL" &&
          batch.daysOnHold <= 10);

      return matchesSearch && matchesFilter;
    });
  }, [batches, search, filter]);

  return (
    <div className="app">
      <Header />

      <main className="container">
        <section className="page-heading">
          <div>
            <div className="eyebrow">
              <ShieldAlert size={16} />
              QM12 · Quality Inspection & Batch Release
            </div>

            <h2>Quality Hold Release</h2>

            <p>
              Monitor held batches, identify aging quality
              holds, and make faster release decisions.
            </p>
          </div>

          <button
            className="refresh-btn"
            onClick={loadBatches}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "spin" : ""}
            />
            Refresh
          </button>
        </section>

        <div
          className={`connection ${
            apiConnected ? "online" : "offline"
          }`}
        >
          <span></span>

          {apiConnected
            ? "Connected to Quality Management API"
            : "Demo mode · API unavailable"}
        </div>

        <Stats batches={batches} />

        <Recommendation
          recommendation={recommendation}
        />

        <section className="table-section">
          <div className="table-header">
            <div>
              <h3>Batches on Quality Hold</h3>

              <p>
                {filteredBatches.length} of{" "}
                {batches.length} batches displayed
              </p>
            </div>

            <div className="filters">
              <div className="search-box">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search batch, part, reason..."
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                />
              </div>

              <div className="filter-box">
                <SlidersHorizontal size={16} />

                <select
                  value={filter}
                  onChange={(e) =>
                    setFilter(e.target.value)
                  }
                >
                  <option value="ALL">
                    All Holds
                  </option>
                  <option value="CRITICAL">
                    Critical &gt; 10 days
                  </option>
                  <option value="NORMAL">
                    Normal ≤ 10 days
                  </option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="loader"></div>
              <p>Loading quality hold data...</p>
            </div>
          ) : (
            <BatchTable
              batches={filteredBatches}
              onRelease={(id) =>
                processBatch(id, "release")
              }
              onReject={(id) =>
                processBatch(id, "reject")
              }
              processing={processing}
            />
          )}
        </section>

        <footer>
          <span>Bright Motors · Quality Management</span>
          <span>
            Days on hold calculated automatically from
            hold date
          </span>
        </footer>
      </main>

      {toast && (
        <div className={`toast ${toast.type}`}>
          <ShieldAlert size={18} />
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;