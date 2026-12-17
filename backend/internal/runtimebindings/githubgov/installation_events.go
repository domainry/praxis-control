package githubgov

import (
	"context"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func (m Managed) webhookSource(id int64) (Installation, Role) {
	switch id {
	case m.Admin.InstallationID:
		return m.Admin, Governance
	case m.Merge.InstallationID:
		return m.Merge, Merger
	case m.Code.InstallationID:
		return m.Code, Code
	default:
		return Installation{}, ""
	}
}

// Use the full installation object to distinguish installation deletion from
// other GitHub events named "deleted". Delivery headers are not signed.
func (n notice) installationLoss(repoID int64) string {
	if n.Installation.AppID <= 0 || n.Installation.Account.ID <= 0 {
		return ""
	}
	for _, repo := range n.Removed {
		if repo.ID == repoID {
			return "removed"
		}
	}
	if n.Repository.ID != 0 {
		return ""
	}
	switch n.Action {
	case "deleted", "suspend":
		return n.Action
	case "removed":
		// GitHub omits the IDs when access changes from all to selected.
		if n.Selection == "selected" && n.Removed != nil && len(n.Removed) == 0 {
			return "selection"
		}
	}
	return ""
}

func (m Managed) installationIDs() [6]int64 {
	return [6]int64{m.Admin.AppID, m.Admin.InstallationID, m.Code.AppID, m.Code.InstallationID, m.Merge.AppID, m.Merge.InstallationID}
}

// Governance has already been verified by Inspect and collaborators. An
// installation webhook can freeze immediately but cannot grant or restore.
func (r Registry) checkInstallations(ctx context.Context, m Managed, state gov.State) error {
	for name := range state.Installations {
		var app Installation
		switch Role(name) {
		case Governance:
			continue
		case Code:
			app = m.Code
		case Merger:
			app = m.Merge
		default:
			return gov.ErrInvalid
		}
		if app.AppID <= 0 || app.InstallationID <= 0 {
			return gov.ErrDenied
		}
		if _, err := app.issue(ctx, m.Scope, r.Transport, map[string]string{"contents": "read"}); err != nil {
			return err
		}
	}
	return nil
}
