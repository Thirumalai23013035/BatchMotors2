import {
  Sparkles,
  ArrowRight
} from "lucide-react";

function Recommendation({ recommendation }) {
  return (
    <section className="recommendation">
      <div className="recommendation-icon">
        <Sparkles size={21} />
      </div>

      <div className="recommendation-content">
        <div className="recommendation-title">
          <span>AI Priority Recommendation</span>
          <span className="ai-badge">AI TIP</span>
        </div>

        <p>{recommendation}</p>
      </div>

      <ArrowRight
        className="recommendation-arrow"
        size={21}
      />
    </section>
  );
}

export default Recommendation;