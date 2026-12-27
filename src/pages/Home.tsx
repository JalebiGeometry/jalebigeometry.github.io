import { Link } from 'react-router';
import { Hero } from '../components/Hero';
import { MatrixThumb } from '../components/MatrixThumb';
import { ShareLink } from '../components/ShareLink';
import { SquareSplit } from '../components/SquareSplit';
import { TreeShadow } from '../components/TreeShadow';
import { usePageTitle } from '../lib/usePageTitle';
import { FEEDBACK_EMAIL, home } from '../site';

export function Home() {
  usePageTitle(home.title);
  return (
    <>
      <Hero />

      <section className="memorise">
        <div>
          <h2>You Were Told to Memorise This</h2>
          <p className="formula" role="img" aria-label="(a + b)² = a² + 2ab + b²">
            <span>(a + b)²</span> <span>=</span> <b className="aa">a²</b> <span>+</span> <b className="ab">2ab</b> <span>+</span> <b className="bb">b²</b>
          </p>
          <p>Now drag the corner. It was only ever a square, cut twice.</p>
        </div>
        <SquareSplit />
      </section>

      <section className="real-life">
        <h2>Your Shadow Can Measure a Tree</h2>
        <p>Slide the sun. Both shadows stretch and shrink together, and the tree is always four of you tall.</p>
        <TreeShadow />
      </section>

      <section className="why">
        <h2>Why Wasn’t It Taught This Way?</h2>
        <div className="argument">
          <p>Students learn the steps and pass the exam. Then life hands them a problem with no chapter number on it.</p>
          <p>We want the syllabus to begin with the feeling. Once you have moved an idea with your own hands, you know it when you meet it, and you know what to do with it.</p>
        </div>
      </section>

      <section className="your-turn">
        <Link className="next" to="/catalog/matrix">
          <div className="thumb"><MatrixThumb /></div>
          <div>
            <h2>Now Move All of Space</h2>
            <p>All it takes is a cat and a hen.</p>
            <span className="button">Start Playing</span>
          </div>
        </Link>
        <div className="share">
          <h2>Which Idea Never Made Sense to You?</h2>
          <p>Tell us. It might be the next one you get to hold.</p>
          <ShareLink className="button">Share Your Thoughts</ShareLink>
          <p className="address">{FEEDBACK_EMAIL}</p>
        </div>
      </section>
    </>
  );
}
