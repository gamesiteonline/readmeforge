import { Brand } from './Brand';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Brand />
          <p>Designed by Fahad Mohamed · GameSite Online.</p>
        </div>
        <nav className="footer__nav" aria-label="Footer">
          <a href="#studio">Studio</a>
          <a href="#themes">Themes</a>
          <a href="#how">How it works</a>
        </nav>
        <p className="footer__note">No account required · local drafts · no upload</p>
      </div>
    </footer>
  );
}
