import type { CheatSheet } from "./types";

// Git cheat sheet. Rows are terminal commands, so they are not run; tests/cheatsheets.test.ts checks that every
// command uses a real `git` subcommand (from `git help -a`).
export const gitSheet: CheatSheet = {
  "slug": "git",
  "title": "Git",
  "language": "git",
  "emoji": "🌿",
  "intro": "Git is a time machine for your project: it saves snapshots of your files so you can go back, try ideas safely, and work with other people. GitHub is a website that stores Git projects online.",
  "tutorIntro": [
    "Hi! This sheet is a map of Git, the tool that saves the history of your project. You do not need to memorise it. Read a row, understand what it does, and come back when you need it.",
    "Every row has a command on the left and what it does on the right. You type these in a terminal, inside your project folder. Replace names like feature-login or abc1234 with your own.",
    "Go top to bottom: the sections get harder as you go. I will walk you through each one, and you can ask me about any command."
  ],
  "runner": "none",
  "sections": [
    {
      "id": "setup",
      "title": "Setting up Git",
      "blurb": "Tell Git who you are once, then you are ready.",
      "level": "beginner",
      "tutor": [
        "Before your first commit, Git needs to know your name and email, because every snapshot (called a commit) is stamped with them. You only do this once per computer, and the --global flag means it applies to all your projects.",
        "Read each row as: git, the command (config), then the setting you are changing. git config --list shows everything Git currently knows. Handy: git help followed by any command opens its manual.",
        "Common mistake: using a different email than the one on your GitHub account, so your commits do not show up as yours. Try setting your own name and email, then run git config --list to check."
      ],
      "tryIt": {
        "code": "git config --global user.name \"Your Name\"\ngit config --global user.email \"you@example.com\"\ngit config --list",
        "task": "Set your name and email, then find them in the list."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git config --global user.name \"Ada Lovelace\"",
              "desc": "Tell Git your name (it appears on your commits)",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git config --global user.email \"ada@example.com\"",
              "desc": "Tell Git your email",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git config --global init.defaultBranch main",
              "desc": "New projects start on a branch called main",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git config --global core.editor \"code --wait\"",
              "desc": "Choose the editor Git opens for commit messages",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git config --list --show-origin",
              "desc": "See every setting and which file it comes from",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git config user.name",
              "desc": "Read back a single setting",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git config --global alias.st status",
              "desc": "Make a shortcut: now git st means git status",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git config --global pull.rebase false",
              "desc": "Make git pull combine changes by merging",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git help commit",
              "desc": "Open the manual for any command",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "starting",
      "title": "Starting a project",
      "blurb": "Create a new repository or copy an existing one.",
      "level": "beginner",
      "tutor": [
        "A repository (repo) is a project folder that Git is tracking, with all its history stored in a hidden .git folder. You get one either by creating it with git init or by copying one from the internet with git clone.",
        "git clone downloads the whole history and sets up a link back to where it came from, called origin. Add --depth 1 if the project is huge and you only need the latest files.",
        "Common mistake: running git init inside a folder that is already part of another repo, which creates a messy repo inside a repo. Check with git status first. Try creating a practice folder and running git init in it."
      ],
      "tryIt": {
        "code": "git init practice\ncd practice\ngit status",
        "task": "Create the folder, then read what git status tells you."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git init",
              "desc": "Turn the current folder into a Git repository",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git init my-project",
              "desc": "Create a new folder that is already a repo",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git clone https://github.com/user/repo.git",
              "desc": "Copy a repo from GitHub to your computer",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git clone https://github.com/user/repo.git my-folder",
              "desc": "Clone into a folder with a name you choose",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git clone --depth 1 https://github.com/user/repo.git",
              "desc": "Download only the latest snapshot (faster)",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git clone --branch dev https://github.com/user/repo.git",
              "desc": "Clone and start on a specific branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git status",
              "desc": "Where am I? What has changed? Run this a lot",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "everyday",
      "title": "The everyday loop",
      "blurb": "Change files, stage them, commit them: the heart of Git.",
      "level": "beginner",
      "tutor": [
        "Git works in three steps. You edit files, then you stage the ones you want with git add, then you commit to save a snapshot with a message. Staging lets you pick exactly what goes into each commit.",
        "git status tells you what is changed or staged, git diff shows the actual line changes, and git log shows the history. Write commit messages that say what and why, like Add login form, not stuff.",
        "Common mistake: git add . stages everything, including files you did not mean to share, like secrets. Look at git status before you commit. Try changing a file, then run git status, git add, and git commit."
      ],
      "tryIt": {
        "code": "git status\ngit add .\ngit commit -m \"My first commit\"\ngit log --oneline",
        "task": "Edit a file, then walk through all four commands."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git status -s",
              "desc": "Short status: two letters per changed file",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git add index.html",
              "desc": "Stage one file for the next commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git add .",
              "desc": "Stage everything that changed in this folder",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git add -p",
              "desc": "Stage change by change, choosing each one",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git commit -m \"Add login form\"",
              "desc": "Save a snapshot with a message",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git commit -am \"Fix typo in header\"",
              "desc": "Stage tracked files and commit in one step",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git diff",
              "desc": "See changes you have not staged yet",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git diff --staged",
              "desc": "See what is staged for the next commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log",
              "desc": "Browse the history of commits",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log --oneline",
              "desc": "History with one short line per commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git rm old-file.txt",
              "desc": "Delete a file and stage the deletion",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git mv old-name.txt new-name.txt",
              "desc": "Rename or move a file and stage it",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "branches",
      "title": "Branches",
      "blurb": "Work on an idea in its own lane without breaking main.",
      "level": "beginner",
      "tutor": [
        "A branch is a separate line of work. You can try a new feature on its own branch, and if it goes badly, main is untouched. Branches in Git are cheap, so make one for every task.",
        "git switch moves you between branches, and adding -c creates the branch first. git branch on its own lists them, with a star next to the one you are on. git checkout -b does the same thing as switch -c and you will see it in older tutorials.",
        "Common mistake: committing on main by accident because you forgot which branch you are on. Check with git branch --show-current. Try making a branch, committing a small change, then switching back to main to see it disappear."
      ],
      "tryIt": {
        "code": "git switch -c try-something\n# edit a file, then:\ngit commit -am \"Try an idea\"\ngit switch main",
        "task": "Look at your files on both branches. What is different?"
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git branch",
              "desc": "List branches (the * marks the current one)",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git branch feature-login",
              "desc": "Create a branch without switching to it",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git switch feature-login",
              "desc": "Move to an existing branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git switch -c feature-login",
              "desc": "Create a branch and switch to it",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git checkout -b feature-login",
              "desc": "The older way to create and switch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git switch -",
              "desc": "Jump back to the branch you were just on",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git branch --show-current",
              "desc": "Print only the current branch name",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git branch -m better-name",
              "desc": "Rename the current branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git branch -d feature-login",
              "desc": "Delete a branch that is already merged",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git branch -D feature-login",
              "desc": "Force-delete a branch, even with unmerged work",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git branch -a",
              "desc": "List local and remote branches",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "remotes",
      "title": "Working with GitHub (remotes)",
      "blurb": "Send your commits online and get other people's.",
      "level": "medium",
      "tutor": [
        "A remote is a copy of your repo somewhere else, usually on GitHub. It is nearly always called origin. push sends your commits up, fetch downloads new ones without touching your files, and pull is fetch plus merge in one step.",
        "The first push of a branch uses -u, which remembers the link so that later you can just type git push and git pull. git remote -v shows where origin points.",
        "Common mistake: git pull with uncommitted changes, or pushing and getting rejected because someone else pushed first. Fetch, look at what changed, then merge or rebase. Try git remote -v and git branch -vv in one of your repos."
      ],
      "tryIt": {
        "code": "git remote -v\ngit fetch\ngit branch -vv",
        "task": "Find out which remote branch your current branch follows."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git remote -v",
              "desc": "Show your remotes and their addresses",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git remote add origin https://github.com/user/repo.git",
              "desc": "Connect this repo to a GitHub repo",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git push -u origin main",
              "desc": "First push: send main and remember the link",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git push",
              "desc": "Send your new commits to the remote",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git fetch",
              "desc": "Download new commits without changing your files",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git pull",
              "desc": "Fetch and merge in one step",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git pull --rebase",
              "desc": "Fetch, then replay your commits on top",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git branch -vv",
              "desc": "See which remote branch each local branch follows",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git push origin --delete old-branch",
              "desc": "Delete a branch on the remote",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git remote set-url origin https://github.com/user/new.git",
              "desc": "Point origin at a different address",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git fetch --prune",
              "desc": "Forget remote branches that were deleted",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "merging",
      "title": "Merging and conflicts",
      "blurb": "Combine branches, and fix it when two edits collide.",
      "level": "medium",
      "tutor": [
        "git merge takes another branch's commits and brings them into the branch you are on. Switch to the branch that should receive the work (often main), then merge the feature branch into it.",
        "A conflict happens when two branches changed the same lines. Git stops and marks the file with <<<<<<<, =======, and >>>>>>> lines. You open the file, keep what you want, delete the markers, then git add the file and commit.",
        "Do not panic: git merge --abort takes you back to before the merge. Common mistake: committing the file with the markers still inside. Search for <<<<<<< before you commit. Try merging a branch you made earlier into main."
      ],
      "tryIt": {
        "code": "git switch main\ngit merge try-something\ngit log --oneline --graph",
        "task": "Merge a practice branch and look at the graph."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git merge feature-login",
              "desc": "Bring another branch's commits into this one",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git merge --no-ff feature-login",
              "desc": "Always record a merge commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git merge --squash feature-login",
              "desc": "Squash a whole branch into one staged change",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git merge --abort",
              "desc": "Cancel a merge that went wrong",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git diff --name-only --diff-filter=U",
              "desc": "List only the files that have conflicts",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git checkout --ours config.json",
              "desc": "In a conflict, keep your version of a file",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git checkout --theirs config.json",
              "desc": "In a conflict, keep the other branch's version",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "# edit the file and delete the <<<<<<< ======= >>>>>>> lines\ngit add config.json",
              "desc": "Mark a conflict as solved",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git commit",
              "desc": "Finish the merge (Git suggests a message)",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git mergetool",
              "desc": "Open a visual tool to resolve conflicts",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git merge-base main feature-login",
              "desc": "Find the commit where two branches split",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "undo",
      "title": "Undoing things safely",
      "blurb": "Take back changes, from one file to a whole commit.",
      "level": "medium",
      "tutor": [
        "Everyone makes mistakes, and Git has an undo for almost all of them. The key is picking the right one. restore fixes files, commit --amend fixes the last commit, and revert undoes an older commit by adding a new one.",
        "reset moves your branch backward. --soft keeps your changes staged, the default (mixed) keeps them but unstaged, and --hard throws them away. Because --hard can delete work for good, use it only when you are sure.",
        "Rule of thumb: if the commit is already pushed and shared, use revert, which is safe. If it is only on your computer, reset or amend is fine. Try making a throwaway commit, then undo it with git reset --soft HEAD~1."
      ],
      "tryIt": {
        "code": "git commit --allow-empty -m \"oops\"\ngit reset --soft HEAD~1\ngit log --oneline",
        "task": "Make a throwaway commit and undo it. Where did the commit go?"
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git restore notes.txt",
              "desc": "Throw away edits to a file (cannot be undone)",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git restore --staged notes.txt",
              "desc": "Unstage a file but keep your edits",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git restore --source=HEAD~2 notes.txt",
              "desc": "Bring back a file as it was 2 commits ago",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git commit --amend -m \"Clearer message\"",
              "desc": "Rewrite the last commit's message",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git commit --amend --no-edit",
              "desc": "Add forgotten changes to the last commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git revert abc1234",
              "desc": "Undo an old commit by adding an opposite commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git revert HEAD",
              "desc": "Safely undo the most recent commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git reset --soft HEAD~1",
              "desc": "Undo the last commit but keep changes staged",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git reset HEAD~1",
              "desc": "Undo the last commit but keep changes unstaged",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git reset --hard HEAD~1",
              "desc": "Undo the last commit and DELETE its changes",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "inspect",
      "title": "Looking at history",
      "blurb": "Find out what happened, when, and who did it.",
      "level": "medium",
      "tutor": [
        "Git remembers everything, and these commands let you dig through it. git log is the main one, and flags change what it shows: --oneline for short lines, --graph to draw branches, -p to see the actual changes.",
        "git show displays one commit in detail, git blame tells you who last changed each line of a file, and git shortlog counts commits per person. git diff with two branches compares them.",
        "A commit is named by a short code like abc1234 (its hash), and HEAD~1 means one commit before where you are. Mistake: forgetting that log lists newest first. Try git log --oneline --graph --all in a repo with branches."
      ],
      "tryIt": {
        "code": "git log --oneline --graph --all\ngit show HEAD",
        "task": "Find the author of the latest commit with git show."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git log --oneline --graph --all",
              "desc": "Draw every branch as a text graph",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log -p",
              "desc": "Show each commit with its line changes",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log --stat",
              "desc": "Show which files each commit touched",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log --author=\"Ada\"",
              "desc": "Only commits by one person",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log --since=\"2 weeks ago\"",
              "desc": "Only recent commits",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log -S\"login\" --oneline",
              "desc": "Find commits that added or removed some text",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log --follow -- old-name.txt",
              "desc": "History of one file, even across renames",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git show abc1234",
              "desc": "Show one commit in detail",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git show HEAD~1",
              "desc": "Show the commit before the latest one",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git blame app.js",
              "desc": "Who last changed each line of a file?",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git shortlog -sn",
              "desc": "Commits per person, most active first",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git diff main..feature-login",
              "desc": "Compare two branches",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git grep \"TODO\"",
              "desc": "Search the tracked files for some text",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "stash",
      "title": "Stashing",
      "blurb": "Shelve unfinished work for a moment.",
      "level": "medium",
      "tutor": [
        "Say you are halfway through something and need to switch branches, but Git will not let you because of your changes. git stash puts your changes on a shelf and gives you a clean folder. Later, git stash pop puts them back.",
        "You can keep several stashes: git stash list shows them as stash@{0}, stash@{1}, and so on. apply puts a stash back but keeps it, and pop puts it back and removes it.",
        "Common mistake: forgetting about stashes, since they are easy to lose track of. Give them a name with push -m. Also, new files are not stashed unless you add -u. Try stashing, running git status, and then popping."
      ],
      "tryIt": {
        "code": "git stash push -m \"half-done idea\"\ngit status\ngit stash pop",
        "task": "Check that your edits vanish and then return."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git stash",
              "desc": "Shelve your changes and get a clean folder",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash push -m \"half-done login\"",
              "desc": "Stash with a name you can recognise",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash -u",
              "desc": "Include brand-new untracked files too",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash list",
              "desc": "See all your stashes",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash pop",
              "desc": "Put the newest stash back and remove it",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash apply stash@{1}",
              "desc": "Put a stash back but keep it on the shelf",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash show -p",
              "desc": "Preview what a stash contains",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash drop stash@{0}",
              "desc": "Delete one stash",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash branch rescue-work",
              "desc": "Turn a stash into a new branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git stash clear",
              "desc": "Delete every stash",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "tags",
      "title": "Tags and releases",
      "blurb": "Put a permanent label on an important commit.",
      "level": "medium",
      "tutor": [
        "A tag is a name for one exact commit, usually used for release versions like v1.0.0. Unlike a branch, a tag does not move when you make new commits.",
        "A plain tag is just a label, while an annotated tag (-a) also stores a message, the date and who made it, which is better for releases. Tags are not sent by git push unless you push them on purpose.",
        "Common mistake: tagging and forgetting to push the tag, so teammates cannot see it. Try tagging your latest commit and run git tag to list it."
      ],
      "tryIt": {
        "code": "git tag -a v0.1.0 -m \"First practice release\"\ngit tag\ngit show v0.1.0",
        "task": "Create a tag and read it back with git show."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git tag v1.0.0",
              "desc": "Label the current commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git tag -a v1.0.0 -m \"First release\"",
              "desc": "Annotated tag with a message",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git tag",
              "desc": "List all tags",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git tag v0.9.0 abc1234",
              "desc": "Tag an older commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git show v1.0.0",
              "desc": "See what a tag points to",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git push origin v1.0.0",
              "desc": "Share one tag",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git push --tags",
              "desc": "Share all your tags",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git tag -d v1.0.0",
              "desc": "Delete a tag on your computer",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git describe --tags",
              "desc": "Nearest tag plus how many commits since",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git checkout v1.0.0",
              "desc": "Look at the project exactly as it was at a tag",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "ignore-clean",
      "title": "Ignoring and cleaning files",
      "blurb": "Keep secrets, builds and junk out of Git.",
      "level": "medium",
      "tutor": [
        "Some files should never be in Git: passwords in .env, the node_modules folder, build output. Put their names in a file called .gitignore, one pattern per line, and Git will skip them.",
        "Important: .gitignore only affects files that are not tracked yet. If you already committed a file, git rm --cached stops tracking it without deleting it from your disk. And if a secret was already pushed, treat it as leaked and change it.",
        "git clean deletes untracked files, so always run git clean -n first, a dry run that only lists what would go. Try creating a .gitignore with .env in it and check git status."
      ],
      "tryIt": {
        "code": "git status --ignored\ngit check-ignore -v .env\ngit ls-files",
        "task": "Create a .env file, ignore it, and confirm Git skips it."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "# write node_modules/ and .env on separate lines in .gitignore\ngit add .gitignore",
              "desc": "List files Git must never track",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git status --ignored",
              "desc": "Show ignored files too",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git check-ignore -v .env",
              "desc": "Why is this file being ignored?",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git rm --cached .env",
              "desc": "Stop tracking a file but keep it on your disk",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git rm -r --cached node_modules",
              "desc": "Stop tracking a whole folder",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git add -f build/keep.txt",
              "desc": "Force-add a file that is ignored",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git clean -n",
              "desc": "Dry run: list untracked files that would be deleted",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git clean -fd",
              "desc": "Delete untracked files and folders for real",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git ls-files",
              "desc": "List every file Git is tracking",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git config --global core.excludesfile ~/.gitignore_global",
              "desc": "One ignore list for all your projects",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "collaboration",
      "title": "Pull request workflow",
      "blurb": "The routine most teams follow for every change.",
      "level": "medium",
      "tutor": [
        "On a team you rarely push straight to main. The usual routine: update main, make a branch for your task, commit, push the branch, and open a pull request (PR) on GitHub so teammates can review it before it is merged.",
        "While your PR is open, keep pushing fixes to the same branch and the PR updates by itself. When it is merged, switch back to main, pull, and delete your old branch. The GitHub command-line tool gh can open pull requests from the terminal too.",
        "Common mistake: starting work from an old main, which causes conflicts later. Always git pull first. Try walking through the first four rows on a practice repo."
      ],
      "tryIt": {
        "code": "git switch main\ngit pull\ngit switch -c practice/pr-flow",
        "task": "Make a change, commit it, and push the branch."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "git switch main && git pull",
              "desc": "Start from the latest main",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git switch -c fix/login-bug",
              "desc": "One branch per task",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git push -u origin fix/login-bug",
              "desc": "Publish the branch, then open a pull request",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git fetch origin",
              "desc": "See what teammates have pushed",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git merge origin/main",
              "desc": "Bring the latest main into your branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git push",
              "desc": "Push review fixes to the same pull request",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git log origin/main..HEAD --oneline",
              "desc": "Commits in your branch that main does not have",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git branch -d fix/login-bug",
              "desc": "Tidy up after your PR is merged",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git remote add upstream https://github.com/original/repo.git",
              "desc": "Fork workflow: also follow the original repo",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git fetch upstream",
              "desc": "Get the original repo's updates",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git worktree add ../hotfix hotfix",
              "desc": "Check out another branch in a second folder",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "rebase-advanced",
      "title": "Rebase and history surgery",
      "blurb": "Tidy history, move commits, and hunt down bugs.",
      "level": "hard",
      "tutor": [
        "Rebase takes your commits and replays them on top of a different starting point, which gives a straight, tidy history instead of merge bubbles. git rebase main updates your branch with the latest main, and -i lets you squash, reword or reorder commits.",
        "The golden rule: never rebase commits that other people already pulled, because rebase rewrites history and their copies would no longer match. After rebasing your own pushed branch, use --force-with-lease, a safer kind of force push.",
        "cherry-pick copies a single commit to where you are, and bisect finds the commit that introduced a bug by asking you good or bad again and again. Try a git rebase -i HEAD~3 on a practice branch to see the editor."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "git rebase main",
              "desc": "Replay your branch on top of the latest main",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git rebase -i HEAD~3",
              "desc": "Squash, reword or reorder the last 3 commits",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git rebase --continue",
              "desc": "Carry on after fixing a rebase conflict",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git rebase --abort",
              "desc": "Cancel the rebase and go back to before",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git rebase --onto main feature~3 feature",
              "desc": "Move part of a branch onto a new base",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git commit --fixup abc1234",
              "desc": "Prepare a fix to squash into an older commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git rebase -i --autosquash main",
              "desc": "Automatically fold fixup commits into place",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git cherry-pick abc1234",
              "desc": "Copy one commit onto this branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git cherry-pick abc1234 def5678",
              "desc": "Copy several commits in order",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git push --force-with-lease",
              "desc": "Safely force-push after rewriting your own branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git bisect start",
              "desc": "Begin hunting for the commit that broke things",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git bisect bad",
              "desc": "Mark the current commit as broken",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git bisect good v1.0.0",
              "desc": "Mark an older commit as working",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git bisect reset",
              "desc": "Finish the hunt and return to your branch",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    },
    {
      "id": "rescue",
      "title": "When something goes wrong",
      "blurb": "Calm steps for the most common emergencies.",
      "level": "hard",
      "tutor": [
        "First, breathe: Git almost never loses committed work. git reflog is your safety net, a private log of everywhere HEAD has been, including commits that no longer appear in the normal log.",
        "To recover, find the commit in the reflog, then either jump back with reset --hard or save it on a new branch with git switch -c. If you see detached HEAD, you are looking at an old commit, so put your work on a branch before leaving.",
        "Before dangerous commands, make a backup branch with git branch backup. Common mistake: running git reset --hard with uncommitted work, which cannot be recovered because it was never committed. Try git reflog in any repo to see your own trail."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "git reflog",
              "desc": "Every place HEAD has been: your safety net",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git reset --hard HEAD@{1}",
              "desc": "Jump back to where you were a moment ago",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git switch -c rescue abc1234",
              "desc": "Save lost commits on a new branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git switch -c my-work",
              "desc": "In detached HEAD? Keep your work on a branch",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git restore --source=abc1234 -- src/app.js",
              "desc": "Fetch one file from any old commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git revert -m 1 abc1234",
              "desc": "Undo a merge commit",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git reset --hard origin/main",
              "desc": "Match the remote and DISCARD local work",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git cherry-pick --abort",
              "desc": "Cancel a cherry-pick that has conflicts",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git diff HEAD@{1}",
              "desc": "Compare now with before your last command",
              "noRun": "a terminal command: run it inside a Git project"
            },
            {
              "code": "git fsck --lost-found",
              "desc": "Search for dangling commits and files",
              "noRun": "a terminal command: run it inside a Git project"
            }
          ]
        }
      ]
    }
  ]
};
