import { Link } from 'react-router';
import { Hero } from '../components/Hero';
import { MailLink } from '../components/MailLink';
import { MatrixThumb } from '../components/MatrixThumb';
import { Memorise } from '../components/Memorise';
import { TreeShadow } from '../components/TreeShadow';
import { t } from '../i18n';
import { useMotion } from '../lib/useMotion';
import { usePageTitle } from '../lib/usePageTitle';
import { FEEDBACK_EMAIL, homePage } from '../site';

export function Home() {
  usePageTitle(homePage.title(t));
  const motion = useMotion();
  return (
    <>
      <Hero motion={motion} />

      <Memorise motion={motion} />

      <section id="shadow" data-section className="real-life">
        <h2>{t.treeTitle}</h2>
        <p>{t.treeText}</p>
        <TreeShadow motion={motion} />
      </section>

      <section id="why" data-section className="why">
        <h2>{t.whyTitle}</h2>
        <div className="argument">
          <p>{t.why1}</p>
          <p>{t.why2}</p>
        </div>
      </section>

      <section className="your-turn">
        <Link id="space" data-section className="next" to="/catalog/matrix">
          <div className="thumb"><MatrixThumb /></div>
          <div>
            <h2>{t.spaceTitle}</h2>
            <p>{t.spaceText}</p>
            <span className="button">{t.start}</span>
          </div>
        </Link>
        <div id="ask" data-section className="share">
          <h2>{t.askTitle}</h2>
          <p>{t.askText}</p>
          <MailLink className="button">{t.thoughts}</MailLink>
          <p className="address">{FEEDBACK_EMAIL}</p>
        </div>
      </section>
    </>
  );
}
