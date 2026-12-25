#!/usr/bin/env bash
# Prévient Cédric par un ticket GitHub (un ticket assigné = un e-mail de GitHub), sans doublon.
#   scripts/alerte.sh ouvrir "Titre" message.txt      ouvre le ticket, ou commente celui déjà ouvert si le message a changé
#   scripts/alerte.sh fermer "Titre" "Commentaire"    ferme le ticket s'il y en a un
# Utilisé par les workflows generate-blog.yml et surveillance.yml (variables GH_TOKEN, GITHUB_REPOSITORY).
set -euo pipefail

action=$1 titre=$2 contenu=$3
depot=$GITHUB_REPOSITORY

tickets() {
  gh issue list --repo "$depot" --state open --search "\"$titre\" in:title" --json number,title \
    | jq -r --arg titre "$titre" '.[] | select(.title == $titre) | .number'
}

case $action in
  ouvrir)
    numero=$(tickets | head -n 1)
    if [ -z "$numero" ]; then
      gh issue create --repo "$depot" --title "$titre" --body-file "$contenu" --assignee "${depot%%/*}" \
        || gh issue create --repo "$depot" --title "$titre" --body-file "$contenu"
    else
      dernier=$(gh issue view "$numero" --repo "$depot" --json body,comments --jq '([.body] + [.comments[].body]) | last' | tr -d '\r')
      if [ "$dernier" = "$(cat "$contenu")" ]; then
        echo "Ticket $numero déjà ouvert avec le même message : rien à ajouter."
      else
        gh issue comment "$numero" --repo "$depot" --body-file "$contenu"
      fi
    fi
    ;;
  fermer)
    for numero in $(tickets); do
      gh issue close "$numero" --repo "$depot" --comment "$contenu"
    done
    ;;
  *)
    echo "Action inconnue : $action" >&2
    exit 2
    ;;
esac
