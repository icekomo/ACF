#!/bin/zsh
# Push the html_splash folder to the A+L GitLab repo, on a separate testbed branch.
# Double-click this file in Finder, or run it in Terminal.
#
# It only ever touches the testbed branch, so nothing on the live site's branches changes.

PROJECT="$(cd "$(dirname "$0")" && pwd)"
REPO_URL="https://git.aplusldesign.com/acf/acf-usa.org.git"
GITLAB="$PROJECT/../acf-usa.org-gitlab"
BRANCH="testbed"

# Safety: never push to the main branches
case "$BRANCH" in
    main|master|production|live)
        echo "BRANCH is set to '$BRANCH'. This script only pushes to a testbed branch."
        exit 1
        ;;
esac

# First run: get a local copy of the GitLab repo next to this project
if [ ! -d "$GITLAB/.git" ]; then
    echo "No GitLab copy yet. Downloading $REPO_URL ..."
    echo "(First time only. A big site can take several minutes.)"
    git clone --progress "$REPO_URL" "$GITLAB" || { echo "Clone failed. Check your GitLab login."; exit 1; }
fi

cd "$GITLAB" || exit 1

echo "Getting the latest from GitLab..."
git fetch -q origin || exit 1

if git show-ref -q --verify "refs/remotes/origin/$BRANCH"; then
    git checkout -q "$BRANCH" 2>/dev/null || git checkout -q -b "$BRANCH" "origin/$BRANCH" || exit 1
    if ! git pull -q --ff-only origin "$BRANCH"; then
        echo "GitLab has changes on $BRANCH that conflict with this copy. Ask Claude for help."
        exit 1
    fi
else
    # First push: start the testbed branch from the repo's default branch
    echo "Creating the $BRANCH branch..."
    DEFAULT="$(git symbolic-ref -q --short refs/remotes/origin/HEAD | sed 's#^origin/##')"
    git checkout -q -B "$BRANCH" "origin/${DEFAULT:-main}" || exit 1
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
printf "Describe the change (or press Return for 'Update ACF testbed'): "
read MESSAGE
[ -z "$MESSAGE" ] && MESSAGE="Update ACF testbed"

git commit -q -m "$MESSAGE" && git push -q -u origin "$BRANCH" && echo "" && echo "Pushed to GitLab ($BRANCH)."
