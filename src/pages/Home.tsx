import { Link } from 'react-router';
import { Hero } from '../components/Hero';
import { MailLink } from '../components/MailLink';
import { MatrixThumb } from '../components/MatrixThumb';
import { SquareSplit } from '../components/SquareSplit';
import { TreeShadow } from '../components/TreeShadow';
import { t } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';
import { FEEDBACK_EMAIL, homePage } from '../site';

export function Home() {
  usePageTitle(homePage.title(t));
  return (
    <>
      <Hero />

      <section className="memorise">
        <div>
          <h2>{t.squareTitle}</h2>
          <p className="formula" role="img" aria-label="(a + b)² = a² + 2ab + b²">
            <span>(a + b)²</span> <span>=</span> <b className="aa">a²</b> <span>+</span> <b className="ab">2ab</b> <span>+</span> <b className="bb">b²</b>
          </p>
          <p>{t.squareText}</p>
        </div>
        <SquareSplit />
      </section>

      <section className="real-life">
        <h2>{t.treeTitle}</h2>
        <p>{t.treeText}</p>
        <TreeShadow />
      </section>

      <section className="why">
        <h2>{t.whyTitle}</h2>
        <div className="argument">
          <p>{t.why1}</p>
          <p>{t.why2}</p>
        </div>
      </section>

      <section className="your-turn">
        <Link className="next" to="/catalog/matrix">
          <div className="thumb"><MatrixThumb /></div>
          <div>
            <h2>{t.spaceTitle}</h2>
            <p>{t.spaceText}</p>
            <span className="button">{t.start}</span>
          </div>
        </Link>
        <div className="share">
          <h2>{t.askTitle}</h2>
          <p>{t.askText}</p>
          <MailLink className="button">{t.thoughts}</MailLink>
          <p className="address">{FEEDBACK_EMAIL}</p>
        </div>
      </section>
    </>
  );
}
