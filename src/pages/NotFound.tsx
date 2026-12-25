import { LinkButton, Mark } from '../components/ui';

export function NotFound() {
  return (
    <main className="lost wrap">
      <Mark className="lost-mark" width={0.05} />
      <h1 tabIndex={-1}>This page isn’t real yet.</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <div className="actions">
        <LinkButton to="/" primary>Go to the home page</LinkButton>
        <LinkButton to="/#projects">See my projects</LinkButton>
      </div>
    </main>
  );
}
