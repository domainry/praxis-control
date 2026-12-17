package githubgov

// MergeNotice contains only signed GitHub facts and the matching local command,
// if one existed when the delivery was received.
type PushDetails struct {
	Branch, Before           string
	Forced, Created, Deleted bool
}

type MergeNotice struct {
	Push                        *PushDetails `json:",omitempty"`
	Pull                        int64
	Head, SHA, ActorID, Attempt string
}

// A successful GitHub write can trigger delivery before our REST call returns.
// A notice never authorizes a write. Only the matching result can settle it.
func (e Event) MatchesMerge(result Event) bool {
	return e.Notice.references(result) && result.Kind == "merged" && result.Subject == e.Notice.SHA
}

func (n *MergeNotice) references(result Event) bool {
	return n != nil && n.Attempt != "" && result.ID == "result-"+n.Attempt
}

func (s *State) freezeForMerge(n *MergeNotice, sequence int64) {
	s.Frozen = true
	s.FreezeSequence = sequence
	if n != nil && n.Push != nil {
		s.UnexpectedPush = n
	} else {
		s.UnexpectedMerge = n
	}
}
