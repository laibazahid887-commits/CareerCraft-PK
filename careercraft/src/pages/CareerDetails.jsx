
import { useParams, Link } from "react-router-dom";
import { getCareerById } from "../data/careersData";
import "./CareerDetails.css";

function CareerDetails() {
  const { id } = useParams();
  const career = getCareerById(id);

  if (!career) {
    return (
      <>
        <main className="career-details-page">
          <div className="career-details-container career-not-found">
            <h1>Career not found</h1>
            <p>The career you're looking for doesn't exist yet.</p>
            <Link to="/careers" className="career-back-link">
              Back to careers
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>

      <main className="career-details-page">
        <div className="career-details-container">
          <Link to="/careers" className="career-back-link">
            ← Back to all careers
          </Link>

          <section className="career-details-hero">
            <span className="career-details-category">
              {career.category}
            </span>

            <h1>{career.title}</h1>
            <p>{career.detailDescription || career.description}</p>
            <span className="career-details-level">Entry Level</span>
          </section>

          <section className="career-details-section">
            <h2>What you'll do</h2>
            <div className="career-detail-list">
              {career.responsibilities.map((item) => (
                <div className="career-detail-item" key={item}>
                  <span className="career-check">✓</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="career-details-section">
            <h2>Skills you'll need</h2>
            <p className="career-section-description">
              Start with the fundamentals and build your skills through practice.
            </p>
            <div className="career-detail-tags">
              {career.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </section>

          <section className="career-details-section">
            <h2>Recommended tools</h2>
            <div className="career-detail-tags tool-tags">
              {career.tools.map((tool) => (
                <span key={tool}>{tool}</span>
              ))}
            </div>
          </section>

          <section className="career-details-section roadmap-section">
            <h2>Your learning roadmap</h2>
            <p className="career-section-description">
              Follow these suggested steps in order. Adjust your learning plan
              as your goals develop.
            </p>

            <div className="career-roadmap">
              {career.roadmap.map((step, index) => (
                <div className="career-roadmap-step" key={step}>
                  <span className="roadmap-number">{index + 1}</span>
                  <div>
                    <span className="roadmap-label">
                      STEP {index + 1}
                    </span>
                    <h3>{step}</h3>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="career-details-cta">
            <div>
              <h2>Ready to understand your skill gaps?</h2>
              <p>
                Compare your current skills with the skills you may need for
                your chosen career.
              </p>
            </div>

            <Link
              to={`/skill-gap?career=${career.skillGapKey}`}
              className="career-details-skill-btn"
            >
              Check my skills <span>→</span>
            </Link>
          </section>
        </div>
      </main>
    </>
  );
}

export default CareerDetails;
