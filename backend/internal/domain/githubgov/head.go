package githubgov

import "strings"

type BranchHead struct {
	Branch string
	SHA    string
}

func (b BranchHead) Valid() bool {
	return b.validBranch() && b.validSHA()
}
func (b BranchHead) validBranch() bool {
	return branchName(b.Branch).valid() && !strings.Contains(b.Branch, "*") && b.validParts()
}
func (b BranchHead) validParts() bool {
	for _, part := range strings.Split(b.Branch, "/") {
		if strings.HasPrefix(part, ".") || strings.HasSuffix(part, ".") || strings.HasSuffix(part, ".lock") {
			return false
		}
	}
	return true
}
func (b BranchHead) validSHA() bool {
	return len(b.SHA) == 40 && strings.Trim(b.SHA, "0123456789abcdef") == "" && strings.Trim(b.SHA, "0") != ""
}

type HeadCheck struct {
	Expected BranchHead
	Actual   BranchHead
}

// Repository history outlives a policy version. Neither a restart nor an edit
// of the initial configuration may bless an unknown commit.
func (s *State) projectHead(e Event) {
	if e.HeadCheck == nil {
		return
	}
	check := *e.HeadCheck
	switch e.Kind {
	case "head-baseline", "merged", "restored":
		s.TrustedHead = check.Actual
	case "head-drift", "head-unverified":
		s.TrustedHead = check.Expected
		s.HeadIncident = &check
		s.Frozen = true
		s.FreezeSequence = e.Sequence
	}
}
