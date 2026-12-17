package githubgov

import (
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

// Never return the ticket itself. Its evidence includes internal identities.
type ReadRequest struct {
	Status    string
	PendingID string
	Until     *time.Time
}

func (m Managed) selfRead(actor gov.Access, state gov.State, now time.Time) *ReadRequest {
	if !m.SelfServiceRead || m.Frozen || state.Frozen {
		return nil
	}
	if actor.Allows(m.Scope, gov.Read, now) {
		return &ReadRequest{Status: "active"}
	}
	// Evaluate an otherwise valid grant against all explicit denials.
	user := actor.Actor.User
	actor.Grants = append(append([]gov.Grant{}, actor.Grants...), gov.Grant{Scope: m.Scope, Action: gov.Read, User: user})
	if !actor.Allows(m.Scope, gov.Read, now) {
		return nil
	}
	result := &ReadRequest{Status: "available"}
	for _, t := range state.Tickets {
		ev := t.Request.Evidence
		if ev.Kind != "access" || t.Request.Login != user || ev.BeneficiaryID != actor.Actor.GitHubID {
			continue
		}
		if t.State == "granted" && now.Before(t.Request.Until) {
			if result.Status != "active" || result.Until.Before(t.Request.Until) {
				result = &ReadRequest{Status: "active", Until: &t.Request.Until}
			}
		}
		if t.State == "pending" && result.Status != "active" {
			result = &ReadRequest{Status: "pending", Until: &ev.Expires}
			if ev.Requester == actor.Actor {
				result.PendingID = t.ID
			}
		}
	}
	return result
}
