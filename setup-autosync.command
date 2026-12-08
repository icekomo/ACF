#!/bin/zsh
# Turns on ACF auto-sync: every 60 seconds your Mac checks GitHub and brings in
# new commits on your current branch, but only when it can fast-forward.
# It never resets or overwrites edits to source files (it skips the update instead).
# If the only local changes are CodeKit's own output (config.codekit3, html_member/deploy/),
# it sets them aside in a Git stash first so the update can land.
# Double-click this file in Finder once. Run it again any time to reinstall.
#
# To turn auto-sync off, run in Terminal:
#   launchctl bootout gui/$(id -u)/com.josh.acf-autosync
#   rm ~/Library/LaunchAgents/com.josh.acf-autosync.plist

REPO="$(cd "$(dirname "$0")" && pwd)"
LABEL="com.josh.acf-autosync"
DIR="$HOME/Library/Application Support/acf-autosync"
SCRIPT="$DIR/sync.sh"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG="$HOME/Library/Logs/acf-autosync.log"
STAMP="$DIR/last-ok"

mkdir -p "$DIR" "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"

cat > "$SCRIPT" <<EOF
#!/bin/bash
REPO="$REPO"
LOG="$LOG"
STAMP="$STAMP"
GIT=/usr/bin/git
log() { echo "\$(date '+%Y-%m-%d %H:%M:%S') \$1" >> "\$LOG"; tail -n 1000 "\$LOG" > "\$LOG.tmp" && mv "\$LOG.tmp" "\$LOG"; }

cd "\$REPO" || { log "repo folder missing"; exit 0; }
GITDIR="\$(\$GIT rev-parse --git-dir 2>>"\$LOG")" || { log "skipped: git could not open the folder (macOS may be blocking it; see the setup notes)"; exit 0; }
date '+%s' > "\$STAMP"
if [ -e "\$GITDIR/MERGE_HEAD" ] || [ -d "\$GITDIR/rebase-merge" ] || [ -d "\$GITDIR/rebase-apply" ] || [ -e "\$GITDIR/index.lock" ]; then
    log "skipped: git is busy"; exit 0
fi
UPSTREAM="\$(\$GIT rev-parse --abbrev-ref --symbolic-full-name @{u} 2>/dev/null)" || { log "skipped: branch has no upstream"; exit 0; }
\$GIT fetch -q origin || { log "skipped: fetch failed"; exit 0; }
LOCAL="\$(\$GIT rev-parse HEAD)"; REMOTE="\$(\$GIT rev-parse @{u})"
if [ "\$LOCAL" = "\$REMOTE" ]; then exit 0; fi
if [ "\$(\$GIT merge-base HEAD @{u})" != "\$LOCAL" ]; then
    log "skipped: you have local commits not on GitHub yet"; exit 0
fi
# CodeKit rewrites its config and the compiled deploy files on its own. If those are the
# only local changes, set them aside in a stash (nothing is deleted) so the update can land.
CHANGED="\$(\$GIT status --porcelain | cut -c4-)"
if [ -n "\$CHANGED" ]; then
    OTHER="\$(echo "\$CHANGED" | grep -v -E '^(config\.codekit3|html_member/deploy/)' )"
    if [ -n "\$OTHER" ]; then
        log "skipped: you have unsaved edits in source files"; exit 0
    fi
    \$GIT stash push -q -u -m "autosync: CodeKit output \$(date '+%Y-%m-%d %H:%M')" -- config.codekit3 html_member/deploy && log "set aside CodeKit output in a stash"
fi
if \$GIT merge --ff-only -q @{u} 2>>"\$LOG"; then
    log "updated to \$(\$GIT log --oneline -1)"
else
    log "skipped: update could not be applied"
fi
EOF
chmod +x "$SCRIPT"

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key><string>$LABEL</string>
    <key>ProgramArguments</key><array><string>/bin/bash</string><string>$SCRIPT</string></array>
    <key>StartInterval</key><integer>60</integer>
    <key>RunAtLoad</key><true/>
    <key>StandardErrorPath</key><string>$LOG</string>
</dict>
</plist>
EOF

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null
launchctl bootstrap "gui/$(id -u)" "$PLIST" 2>/dev/null || launchctl load "$PLIST"

# Check a real background run, not a run from Terminal: macOS gives background jobs
# fewer permissions (for example, no access to Documents, Desktop or Downloads).
rm -f "$STAMP"
launchctl kickstart -k "gui/$(id -u)/$LABEL" 2>/dev/null
for i in 1 2 3 4 5 6 7 8 9 10; do [ -e "$STAMP" ] && break; sleep 1; done
echo ""
if [ -e "$STAMP" ]; then
    echo "ACF auto-sync is on. It checks GitHub every 60 seconds."
else
    echo "Auto-sync is installed, but the background job could not open this folder:"
    echo "  $REPO"
    case "$REPO" in
        "$HOME/Documents"*|"$HOME/Desktop"*|"$HOME/Downloads"*)
            echo "macOS blocks background jobs from Documents, Desktop and Downloads."
            echo "Move the project somewhere like ~/Sites/ACF and run this file again from there." ;;
    esac
fi
echo "Log: $LOG"
