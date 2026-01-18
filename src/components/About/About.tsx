import React from 'react';
import './About.css'; 

const About: React.FC = () => {
  return (
    <div className="about-container">
      <h1 className="about-title">Welcome to Our Gallery!</h1>

      <p className="about-paragraph">
        At **[Your Gallery Name]**, we believe art is a bridge connecting diverse souls. Our space is dedicated to fostering a vibrant dialogue between artists and visitors, inspiring new perspectives, and enriching lives.
      </p>

      <h2 className="about-heading">Our Mission</h2>
      
      <p className="about-paragraph">
        Our mission is to be a dynamic hub of artistic and creative energy that transforms lives within our community and globally. We curate exhibitions, performances, and programs that challenge, inspire, and engage. We are constantly seeking the masterpieces of tomorrow while passionately developing our collection of modern and contemporary art.
      </p>

      <h2 className="about-heading">Our History</h2>
      <p className="about-paragraph">
        Art galleries have evolved significantly throughout history, transitioning from the exclusive domains of aristocratic palaces and churches to the vibrant public spaces we know today. **[Your Gallery Name]** proudly continues this rich tradition, offering an accessible and inspiring environment where creativity can flourish and be celebrated by all.
      </p>

      {/* תמונה 1 - גלריה מודרנית - נתיב מעודכן */}
      <div className="about-image-wrapper">
        <img 
          src="/images/productImages/29.png" // ודא שנתיב זה נכון
          alt="Modern art gallery interior" 
          className="about-image" 
        />
        <p className="image-caption">Step inside our beautifully designed modern space.</p>
      </div>

      <h2 className="about-heading">Our Collection</h2>
      <p className="about-paragraph">
        We are honored to showcase a diverse and captivating collection, ranging from **paintings and sculptures** to **photography and new media installations**. Each piece tells a unique story, inviting you to explore new perspectives, challenge your perceptions, and discover the profound beauty and complexity of human expression.
      </p>

      {/* תמונה 2 - אנשים מתבוננים באמנות - נתיב מעודכן */}
      <div className="about-image-wrapper">
        <img 
          src="/images/GALERY.png" // ודא שנתיב זה נכון
          alt="People observing modern art in a gallery" 
          className="about-image" 
        />
        <p className="image-caption">Visitors engaging with the diverse artworks in our gallery.</p>
      </div>

      <h2 className="about-heading">Visit Us</h2>
      <p className="about-paragraph">
        We warmly invite you to immerse yourself in the world of art at **[Your Gallery Name]**. Check our website for current exhibitions, opening hours, and special events. We look forward to welcoming you!
      </p>
    </div>
  );
};

export default About;