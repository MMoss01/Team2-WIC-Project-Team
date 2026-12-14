import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Github, Menu, X } from 'lucide-react';

const LINKS = [
  { name: 'Atlas', path: '/' },
  { name: 'MRI classifier', path: '/classifier' },
  { name: 'Connectome', path: '/connectome' },
  { name: 'Methods', path: '/methods' },
];

const REPO = 'https://github.com/MMoss01/Team2-WIC-Project-Team';

export function Navbar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const links = LINKS.map((l) => {
    const on = pathname === l.path;
    return (
      <Link
        key={l.path}
        to={l.path}
        onClick={() => setOpen(false)}
        aria-current={on ? 'page' : undefined}
        className={`flex min-h-11 items-center rounded-full px-4 text-lg transition-colors ${
          on ? 'glass glass-inner font-medium' : 'hover:bg-white/40'
        }`}
      >
        {l.name}
      </Link>
    );
  });

  return (
    <nav className="sticky top-0 z-50 bg-[#b3ccde]/80 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="font-display text-3xl tracking-tight italic" onClick={() => setOpen(false)}>
          NeuroAtlas
        </Link>
        <div className="flex items-center gap-1">
          <div className="hidden items-center gap-1 md:flex">{links}</div>
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub repository"
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/40"
          >
            <Github className="h-6 w-6" />
          </a>
          <button
            onClick={() => setOpen(!open)}
            className="flex h-11 w-11 items-center justify-center rounded-full md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
          </button>
        </div>
      </div>
      {open && <div className="flex flex-col gap-1 px-5 pb-5 md:hidden">{links}</div>}
    </nav>
  );
}
