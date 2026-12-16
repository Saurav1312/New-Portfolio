import { useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { navLinks, profile } from '../data/portfolio';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>('');
  const [stageId, setStageId] = useState<string>('');
  const bar = useRef<HTMLDivElement>(null);

  // Scroll state + progress bar
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Active section highlight: static sections via IntersectionObserver,
  // the pinned 3D workspace reports its own section through a custom event.
  useEffect(() => {
    const jsMode = document.documentElement.classList.contains('js');
    const ids = jsMode ? ['about'] : navLinks.map((l) => l.id);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const id = e.target.id;
          setActive((prev) => (e.isIntersecting ? id : prev === id ? '' : prev));
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    const onStage = (e: Event) => setStageId((e as CustomEvent<string>).detail || '');
    window.addEventListener('stagesection', onStage);
    return () => { io.disconnect(); window.removeEventListener('stagesection', onStage); };
  }, []);
  const current = stageId || active;

  // Lock body scroll + Escape to close when the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className="nav" data-scrolled={scrolled || open}>
        <div className="wrap nav-inner">
          <a href="#top" className="nav-logo" aria-label={`${profile.name}, back to top`}>
            <span className="nav-logo-mark">S</span>
            <span>{profile.name}</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            {navLinks.map((l) => (
              <a key={l.id} href={`#${l.id}`} className="nav-link" aria-current={current === l.id}>
                {l.label}
              </a>
            ))}
          </nav>

          <a href="#contact" className="nav-cta">
            Hire me <ArrowUpRight size={16} />
          </a>

          <button
            className="nav-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <div className="nav-progress" ref={bar} aria-hidden="true" />
      </header>

      <div id="mobile-menu" className="menu" data-open={open} aria-hidden={!open}>
        {navLinks.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            className="menu-link"
            aria-current={current === l.id}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
          >
            {l.label}
            <ArrowUpRight size={24} />
          </a>
        ))}
        <p className="menu-foot">{profile.email}</p>
      </div>
    </>
  );
}
