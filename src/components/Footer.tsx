import { Brand } from './Brand';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Brand />
          <p>Beautiful GitHub profiles, forged in your browser.</p>
        </div>
        <nav className="footer__nav" aria-label="Footer">
          <a href="#studio">Studio</a>
          <a href="#themes">Themes</a>
          <a href="#how">How it works</a>
        </nav>
        <p className="footer__note">No accounts · No uploads · No tracking</p>
      </div>
    </footer>
  );
}
