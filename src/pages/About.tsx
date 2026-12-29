import { Link } from 'react-router';
import { MailLink } from '../components/MailLink';
import { t } from '../i18n';
import { coil } from '../lib/coil';
import { usePageTitle } from '../lib/usePageTitle';
import { aboutPage, FEEDBACK_EMAIL, REPOSITORY_URL } from '../site';

const { hexes, blades } = coil(8);

export function About() {
  usePageTitle(aboutPage.title(t));
  const questions = [
    [t.startQ, t.startA],
    [t.useQ, t.useA],
    [t.offlineQ, t.offlineA],
    [t.nextQ, t.nextA],
    [t.aiQ, t.aiA],
    [t.translationsQ, t.translationsA],
  ];
  return (
    <div className="about">
      <section className="about-lead">
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
          <path className="blades" d={blades} />
          <path className="hexes" d={hexes} />
        </svg>
        <div>
          <h1>{t.aboutTitle}</h1>
          <p>{t.aboutLead}</p>
        </div>
      </section>

      <section className="promises">
        <div>
          <h2>{t.freeTitle}</h2>
          <p>{t.freeText}</p>
        </div>
        <div>
          <h2>{t.privateTitle}</h2>
          <p>{t.privateText}</p>
        </div>
        <div>
          <h2>{t.openTitle}</h2>
          <p>{t.openText}</p>
          <a href={REPOSITORY_URL} target="_blank" rel="noreferrer">{t.seeCode}</a>
        </div>
      </section>

      <section className="own">
        <h2>{t.ownTitle.split(/(?<=[.।]) /).map((sentence) => <span key={sentence}>{sentence} </span>)}</h2>
        <div>
          <p>{t.ownText}</p>
          <Link className="button" to="/catalog">{t.explore}</Link>
        </div>
      </section>

      <section className="beliefs">
        <div>
          <h2>{t.frameTitle}</h2>
          <p>{t.frameText}</p>
        </div>
        <div>
          <h2>{t.inspiredTitle}</h2>
          <p>{t.inspiredText}</p>
        </div>
      </section>

      <section id="questions" data-section className="questions">
        <h2>{t.faqTitle}</h2>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <MailLink className="button">{t.thoughts}</MailLink>
          <p className="address">{FEEDBACK_EMAIL}</p>
        </div>
      </section>

      <p className="made-in">{t.madeIn}</p>
    </div>
  );
}
