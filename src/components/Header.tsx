import { ArrowUpRight } from 'lucide-react';
import { Brand } from './Brand';

export function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Brand />
        <nav className="site-nav" aria-label="Main">
          <a href="#studio">Studio</a>
          <a href="#themes">Themes</a>
          <a href="#how">How it works</a>
        </nav>
        <a className="btn btn--primary btn--small site-header__cta" href="#studio">
          Start forging
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
