#!/bin/bash
# Standbilder zu Zeitpunkten (Originalzeit der Stimme) als Übersicht: ./reihe.sh ausgabe.jpg spalten z1 z2 ...
o=$1;c=$2;shift 2;h=$((($#+1)/2));node still.mjs "${@:1:$h}" 2>&1 | grep -E "ERR|PAGE [^L]" & node still.mjs "${@:$((h+1))}" 2>&1 | grep -E "ERR|PAGE [^L]" & wait
f=();for s in "$@";do f+=("st/s$s.jpg");done;montage "${f[@]}" -tile ${c}x -geometry 400x711+3+3 st/$o
