from _lib import F
N = 'companions-of-the-cave'
with F(N, 'src/ui/ui.css') as f:
    f.t = f.t.rstrip('\n') + '''

/* The timeline stands beside the tools and above the hint of the controls. */
.coc-ui:not(.coc-touch) .coc-timeline {
  left: calc(214px + var(--safe-l));
  right: auto;
  bottom: calc(68px + var(--safe-b));
  width: min(720px, calc(100% - 428px - var(--safe-l) - var(--safe-r)));
}

@media (max-width: 900px) {
  .coc-ui:not(.coc-touch) .coc-timeline {
    left: calc(74px + var(--safe-l));
    width: calc(100% - 148px - var(--safe-l) - var(--safe-r));
  }
}

/* Touch: below the tools. */
.coc-touch .coc-timeline {
  top: calc(120px + var(--safe-t));
  max-height: 40vh;
}
'''
