# Production deployment

A push to main builds the existing public Sanity dataset in GitHub Actions. After build succeeds, the workflow writes only the static export and its revision/digest to the machine-managed vps-build branch. Do not push to that branch manually. This avoids putting SSH credentials in Actions and keeps build work off the VPS.

A restricted systemd service polls for a successful snapshot. It verifies the archive, prepares a versioned directory, atomically replaces the current symlink, and restores it if the origin does not serve the expected revision. Nginx serves static files directly, so normal deployments do not need an Nginx restart or reload. The Actions run verifies that the public HTTPS site then serves the exact source commit.

Production files: /srv/portfolio/current, /srv/portfolio/previous, and /srv/portfolio/releases. Inspect status with systemctl status portfolio-deploy.timer and logs with journalctl -u portfolio-deploy.service. Stop the timer before a manual rollback; verify the target and use an atomic symlink replacement before re-enabling automation.

## Published Sanity content

Publishing, unpublishing, or deleting in the public production dataset no longer needs a Git push. GitHub Actions checks the published document fingerprint every five minutes on its schedule (GitHub may delay scheduled runs). Drafts and release previews do not count. When the public fingerprint changes, Actions rebuilds and the VPS activates the resulting files; no extra listener, Sanity token, GitHub PAT, or VPS build process is required. A no-change check never installs dependencies or builds.

The public verification marker (/__portfolio_revision.json) contains the Git source SHA, a unique Actions build ID, and the published content fingerprint. An unchanged Git SHA is allowed: both the VPS and the production check verify the particular build rather than treating the SHA alone as new content. If the dataset changes while the export is being built, the workflow keeps the prior release live and the next check retries with stable content. Use the workflow's content-only input to run the same change detection on demand.

When migrating hosts, install the revision-aware receiver before enabling the workflow. Archive only verified snapshots whose source SHA, build ID, and content fingerprint match the active site. Treat old SHA-only backups as legacy snapshots.
