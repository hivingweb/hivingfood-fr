# Fabrique la partie automatique de nuit-accueil.css à partir des styles de index.html.
# Usage : perl docs/outils/nuit-accueil.pl index.html > partie-auto.css
# Pour chaque règle de l'accueil, on écrit sa version nuit : blocs pétrole en bleu, cartes blanches en bleu nuit,
# texte posé sur du lime en pétrole, bordures pétrole en blanc léger. Le mode jour n'est pas touché.
use strict; use warnings;
local $/; my $h = <>; my $css = '';
while ($h =~ m{<style[^>]*>(.*?)</style>}sg) { $css .= $1 . "\n"; }
$css =~ s{/\*.*?\*/}{}sg;
my @out;
sub rule {
  my ($sel, $body, $media) = @_;
  return if $sel =~ /^\s*(\@|from|to|\d+%)/ || $sel =~ /html\.nuit|:root/;
  my @d;
  push @d, 'background-color:var(--n-bloc)' if $body =~ /background(?:-color)?:\s*(?:var\(--petrol\)|#00363E)\s*(?:;|$|!)/i;
  push @d, 'background-color:var(--n-card)' if $body =~ /background(?:-color)?:\s*(?:#fff|#ffffff|white)\s*(?:;|$|!)/i;
  my $lime = ($body =~ /background(?:-color)?:\s*(?:var\(--lime\)|#C6EE8B)\s*(?:;|$|!)/i);
  push @d, "background-color:var(--lime)", "color:var(--n-ink)" if $lime;
  # texte, traits et pictos en vert foncé écrits en dur : blanc en mode nuit (sauf sur du lime)
  if (!$lime && $sel !~ /lime/) {
    for my $p (qw(color stroke fill)) {
      push @d, "$p:#fff" if $body =~ /(?:^|;)\s*$p:\s*#00363E\s*(?:;|$|!)/i;
      push @d, "$p:rgba(255,255,255,$1)" if $body =~ /(?:^|;)\s*$p:\s*rgba\(0,\s*54,\s*62,\s*([\d.]+)\)/i;
    }
  }
  push @d, 'border-color:rgba(255,255,255,.26)' if $body =~ /border[a-z-]*:[^;]*rgba\(0,\s*54,\s*62/i;
  return unless @d;
  my $s = join(',', map { s/^\s+|\s+$//g; "html.nuit $_" } grep { /\S/ } split /,(?![^()]*\))/, $sel);
  my $r = "$s\{" . join(';', @d) . "}";
  push @out, $media ? "$media\{$r}" : $r;
}
my ($depth, $buf, $media, $sel) = (0, '', '', '');
for my $c (split //, $css) {
  if ($c eq '{') {
    if ($depth == 0 && $buf =~ /^\s*\@(media|supports)/) { ($media = $buf) =~ s/^\s+|\s+$//g; $buf = ''; $depth = -1; next; }   # on entre dans un @media
    $sel = $buf; $buf = ''; $depth++ if $depth >= 0; $depth = 1 if $depth == -1 && 0; 
    if ($depth == -1) { $depth = -2; }   # règle dans un @media
    next;
  }
  if ($c eq '}') {
    if ($depth == -2) { rule($sel, $buf, $media); $buf = ''; $depth = -1; next; }
    if ($depth == -1) { $media = ''; $buf = ''; $depth = 0; next; }
    if ($depth == 1) { rule($sel, $buf, ''); $buf = ''; $depth = 0; next; }
    $depth-- if $depth > 1; $buf = ''; next;
  }
  $buf .= $c;
}
print join("\n", @out), "\n";
