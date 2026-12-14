# Production deployment

A push to main builds the existing public Sanity dataset in GitHub Actions. After build succeeds, the workflow writes only the static export and its revision/digest to the machine-managed vps-build branch. Do not push to that branch manually. This avoids putting SSH credentials in Actions and keeps build work off the VPS.

A restricted systemd service polls for a successful snapshot. It verifies the archive, prepares a versioned directory, atomically replaces the current symlink, and restores it if the origin does not serve the expected revision. Nginx serves static files directly, so normal deployments do not need an Nginx restart or reload. The Actions run verifies that the public HTTPS site then serves the exact source commit.

Production files: /srv/portfolio/current, /srv/portfolio/previous, and /srv/portfolio/releases. Inspect status with systemctl status portfolio-deploy.timer and logs with journalctl -u portfolio-deploy.service. Stop the timer before a manual rollback; verify the target and use an atomic symlink replacement before re-enabling automation.
