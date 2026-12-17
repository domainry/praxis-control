package runtimecontrol

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

// Field order is part of the signed Rust/Go wire format.
type VolumePressureEvent struct {
	Sequence   int64     `json:"sequence"`
	RuntimeID  RuntimeID `json:"runtimeId"`
	Fence      int64     `json:"fencingRevision"`
	EventID    string    `json:"eventId"`
	Volume     string    `json:"volumeName"`
	Owner      OwnerKey  `json:"runtimeOwnerKey"`
	Previous   int64     `json:"previousLevel"`
	Level      int64     `json:"level"`
	BytesFree  int64     `json:"bytesFree"`
	InodesFree int64     `json:"inodesFree"`
	Created    int64     `json:"createdAt"`
}
type VolumePressureReport struct {
	NodeID    NodeID              `json:"nodeId"`
	Event     VolumePressureEvent `json:"event"`
	Issued    int64               `json:"issuedAt"`
	Signature string              `json:"signature"`
}

func (r VolumePressureReport) Payload() []byte {
	body, _ := json.Marshal(r.Event)
	return []byte(fmt.Sprintf("praxis-volume-pressure-v1\n%s\n%d\n%s", r.NodeID, r.Issued, body))
}
func (r VolumePressureReport) Validate(now time.Time) error {
	e := r.Event
	validLevel := func(l int64) bool { return l == 0 || l == 80 || l == 90 || l == 100 }
	if !strings.HasPrefix(string(r.NodeID), "pool-") || r.NodeID.Validate() != nil || e.Owner.Validate() != nil || e.RuntimeID.Validate() != nil ||
		e.Volume != fmt.Sprintf("praxis-owner-%x-data", sha256.Sum256([]byte(e.Owner))) || e.Fence < 1 || e.Sequence < 1 || !validLevel(e.Previous) || !validLevel(e.Level) || e.Previous == e.Level ||
		len(e.EventID) != 36 || !strings.HasPrefix(e.EventID, "vpe_") || !validIdentifier(e.EventID) || e.Created <= 0 || e.Created > now.Add(2*time.Minute).Unix() || e.BytesFree < 0 || e.InodesFree < 0 || r.Issued <= 0 || len(r.Signature) != 86 {
		return ErrInvalid
	}
	return nil
}

// Field order matches the Node's signed JSON. No user-controlled diagnostics.
type MemberLimitEvent struct {
	Sequence  int64     `json:"sequence"`
	RuntimeID RuntimeID `json:"runtimeId"`
	Fence     int64     `json:"fencingRevision"`
	EventID   string    `json:"eventId"`
	Owner     OwnerKey  `json:"runtimeOwnerKey"`
	Active    bool      `json:"active"`
	Created   int64     `json:"createdAt"`
}
type MemberLimitReport struct {
	NodeID    NodeID           `json:"nodeId"`
	Event     MemberLimitEvent `json:"event"`
	Issued    int64            `json:"issuedAt"`
	Signature string           `json:"signature"`
}

func (r MemberLimitReport) Payload() []byte {
	body, _ := json.Marshal(r.Event)
	return []byte(fmt.Sprintf("praxis-member-limit-v1\n%s\n%d\n%s", r.NodeID, r.Issued, body))
}
func (r MemberLimitReport) Validate(now time.Time) error {
	e := r.Event
	if !strings.HasPrefix(string(r.NodeID), "pool-") || r.NodeID.Validate() != nil || e.Owner.Validate() != nil || e.RuntimeID.Validate() != nil || e.Fence < 1 || e.Sequence < 1 || len(e.EventID) != 36 || !strings.HasPrefix(e.EventID, "lim_") || !validIdentifier(e.EventID) || e.Created <= 0 || e.Created > now.Add(2*time.Minute).Unix() || r.Issued <= 0 || len(r.Signature) != 86 {
		return ErrInvalid
	}
	return nil
}
