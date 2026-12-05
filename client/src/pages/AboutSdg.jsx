import { Link } from 'react-router-dom';

const commitments = [
  {
    title: 'Free book access',
    description: 'A searchable, well-organized catalog helps learners discover library books without a purchase barrier.'
  },
  {
    title: 'Free study space',
    description: 'Patrons can reserve community study spaces at no cost, with clear availability and fair conflict checks.'
  },
  {
    title: 'Fair access when demand is high',
    description: 'A first-in, first-notified waitlist gives people a clear place in line when a popular title has no copies available.'
  },
  {
    title: 'A welcoming learning community',
    description: 'Reading lists, accessible forms, and responsive pages support different ways of learning and using the library.'
  }
];

export default function AboutSdg() {
  return (
    <main className="sdg-page">
      <header className="sdg-intro">
        <div className="sdg-page-badge" aria-label="Sustainable Development Goal 4, Quality Education">
          <strong>4</strong><span>QUALITY<br />EDUCATION</span>
        </div>
        <p className="eyebrow">Our purpose</p>
        <h1>Learning belongs to everyone.</h1>
        <p className="sdg-lede">
          Open Shelf is a community library platform designed to make learning resources and welcoming study spaces easier to reach.
        </p>
      </header>

      <section className="sdg-goal-copy">
        <p className="eyebrow">United Nations Sustainable Development Goal 4</p>
        <h2>Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all.</h2>
        <div className="sdg-targets">
          <article>
            <span>Target 4.6</span>
            <p>Support literacy and numeracy for young people and adults by making books and learning resources available to the community.</p>
          </article>
          <article>
            <span>Target 4.a</span>
            <p>Contribute to inclusive and effective learning environments through a welcoming library and free, bookable spaces for study.</p>
          </article>
          <article>
            <span>SDG 10 · secondary</span>
            <p>Reduce barriers to participation by keeping access free and providing fair queues for high-demand books.</p>
          </article>
        </div>
      </section>

      <section className="sdg-feature-section">
        <p className="eyebrow">From goal to everyday use</p>
        <h2>How the library supports learning</h2>
        <div className="sdg-feature-grid">
          {commitments.map((item, index) => (
            <article key={item.title}>
              <span className="sdg-feature-number">0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="sdg-callout">
        <p>Every learner deserves room to read, reflect, and grow.</p>
        <Link className="button button-primary" to="/catalog">Explore the library</Link>
      </div>
    </main>
  );
}
