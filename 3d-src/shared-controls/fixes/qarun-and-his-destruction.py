from _lib import F
N = 'qarun-and-his-destruction'
with F(N, 'src/ui/ui.css') as f:
    f.t = f.t.rstrip('\n') + '''

/* Touch: the tools stand below the timeline of the stages. */
.qrn-touch .qrn-free-tools {
  top: calc(130px + var(--safe-t));
}

/* Wider: the timeline names its stages and is taller. */
@media (min-width: 600px) {
  .qrn-touch .qrn-free-tools {
    top: calc(156px + var(--safe-t));
  }
}
'''
