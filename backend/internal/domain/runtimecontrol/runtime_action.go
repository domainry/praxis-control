package runtimecontrol

import (
	"crypto/sha256"
	"fmt"
)

type RuntimeAction struct {
	ID      RuntimeID `json:"runtime_id"`
	Profile string    `json:"execution_profile"`
	Fence   uint64    `json:"fencing_revision"`
	Action  string    `json:"action"`
}

func (a RuntimeAction) Validate() error {
	if a.ID.Validate() != nil || !ValidScopeIdentifier(a.Profile) || a.Fence == 0 {
		return ErrInvalid
	}
	switch a.Action {
	case "start", "stop", "delete":
		return nil
	}
	return ErrInvalid
}
func (a RuntimeAction) Digest() string {
	return fmt.Sprintf("sha256:%x", sha256.Sum256([]byte(fmt.Sprintf("%s\x00%s\x00%d\x00%s", a.ID, a.Profile, a.Fence, a.Action))))
}

type RuntimeActionJob struct {
	Spec RuntimeSpec
	Kind RuntimeCommandKind
}
