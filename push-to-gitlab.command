#!/bin/zsh
# Push the html_splash folder to the GitLab repo (branch set below).
# Double-click this file in Finder, or run it in Terminal.

PROJECT="$(cd "$(dirname "$0")" && pwd)"
GITLAB="$PROJECT/../acf-gitlab"   # TODO: your local GitLab checkout folder
BRANCH="main"                    # TODO: the GitLab branch to push to

if [ ! -d "$GITLAB/.git" ]; then
    echo "Can't find the GitLab checkout at: $GITLAB"
    exit 1
fi

cd "$GITLAB" || exit 1

echo "Getting the latest $BRANCH from GitLab..."
git checkout -q "$BRANCH" || exit 1
if ! git pull -q --ff-only origin "$BRANCH"; then
    echo "GitLab has changes that conflict with this checkout. Ask Claude for help."
    exit 1
fi

echo "Copying html_splash..."
rsync -a --delete --exclude ".DS_Store" "$PROJECT/html_splash/" "$GITLAB/html_splash/"

git add -A html_splash
if git diff --cached --quiet; then
    echo "Nothing has changed since the last push."
    exit 0
fi

echo ""
echo "Files being pushed:"
git diff --cached --stat | tail -20
echo ""
printf "Describe the change (or press Return for 'Update ACF site'): "
read MESSAGE
[ -z "$MESSAGE" ] && MESSAGE="Update ACF site"

git commit -q -m "$MESSAGE" && git push -q origin "$BRANCH" && echo "" && echo "Pushed to GitLab ($BRANCH)."
