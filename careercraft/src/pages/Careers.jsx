import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { careers, careerCategories as categories } from "../data/careersData";
import "./Careers.css";

function Careers() {
    const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Careers");

  const filteredCareers = careers.filter((career) => {
    const matchesCategory =
      activeCategory === "All Careers" ||
      career.category === activeCategory;

    const searchableText = [
      career.title,
      career.category,
      career.description,
      ...(career.previewSkills || []),
      ...(career.skills || []),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(
      searchTerm.trim().toLowerCase()
    );

    return matchesCategory && matchesSearch;
  });

  return (
    <>

      <main className="careers-page">
        <section className="careers-hero">
          <div className="careers-container">
            <span className="careers-eyebrow">
              EXPLORE YOUR POSSIBILITIES
            </span>

            <h1>
              Discover a career path
              <br />
              <span>that fits your goals.</span>
            </h1>

            <p>
              Explore career options, discover their essential skills,
              and find a direction for your professional journey.
            </p>

            <div className="careers-stats">
              <div>
                <strong>Technology</strong>
                <span>Build digital solutions</span>
              </div>
              <div>
                <strong>Design & Creative</strong>
                <span>Create meaningful experiences</span>
              </div>
              <div>
                <strong>Business & Education</strong>
                <span>Explore diverse opportunities</span>
              </div>
            </div>
          </div>
        </section>

        <section className="career-catalogue">
          <div className="careers-container">
            <div className="catalogue-heading">
              <div>
                <span className="careers-eyebrow">CAREER CATALOGUE</span>
                <h2>Explore your options</h2>
                <p>Find roles that match your interests and goals.</p>
              </div>

              <span className="career-count">
                {filteredCareers.length}{" "}
                {filteredCareers.length === 1 ? "career" : "careers"}
              </span>
            </div>

            <div className="career-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Search careers, categories, or skills..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search careers"
              />
            </div>

            <div className="career-filters" aria-label="Filter career categories">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={
                    activeCategory === category
                      ? "career-filter active"
                      : "career-filter"
                  }
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                >
                  {category}
                </button>
              ))}
            </div>

            {filteredCareers.length > 0 ? (
              <div className="career-grid">
                {filteredCareers.map((career) => (
                  <article className="career-card" key={career.id}>
                    <div className="career-card-top">
                      <div className="career-card-icon">{career.icon}</div>
                      <span className="career-level">{career.level}</span>
                    </div>

                    <span className="career-category">
                      {career.category}
                    </span>

                    <h3>{career.title}</h3>
                    <p className="career-description">
                      {career.description}
                    </p>

                    <div className="career-skills">
                      {(career.previewSkills || career.skills).map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>

                    <button
  type="button"
  className="career-details-button"
  onClick={() => navigate(`/careers/${career.id}`)}
>
  Explore this career <span>→</span>
</button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="career-empty">
                <div className="empty-icon">⌕</div>
                <h3>No careers found</h3>
                <p>Try another search term or choose a different category.</p>
                <button
                  type="button"
                  className="career-reset-button"
                  onClick={() => {
                    setSearchTerm("");
                    setActiveCategory("All Careers");
                  }}
                >
                  Clear search and filters
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

export default Careers;