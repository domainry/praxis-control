package githubgov

import (
	"context"
	"strings"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type gitEntry struct{ Path, Type, Mode, SHA string }
type gitDirectory struct {
	SHA       string
	Truncated *bool
	Tree      []gitEntry
}

// Resolve one directory at a time. A recursive tree can silently omit the
// target in large repositories. Never replace links, directories or submodules.
func (c Client) publicationModes(ctx context.Context, s gov.Scope, root string, paths []string) (map[string]string, error) {
	cache := map[string][]gitEntry{}
	remaining := 100000
	modes := map[string]string{}
	for _, path := range paths {
		sha := root
		modes[path] = "100644"
		parts := strings.Split(path, "/")
		for i, part := range parts {
			entries, ok := cache[sha]
			if !ok {
				var dir gitDirectory
				if len(cache) >= 100 || !commitPattern.MatchString(sha) || c.call(ctx, s, Code, 0, "GET", repo(s)+"/git/trees/"+sha, nil, &dir) != nil || dir.SHA != sha || dir.Truncated == nil || *dir.Truncated || dir.Tree == nil {
					return nil, gov.ErrStale
				}
				remaining -= len(dir.Tree)
				if remaining < 0 {
					return nil, gov.ErrStale
				}
				entries = dir.Tree
				cache[sha] = entries
			}
			var found *gitEntry
			for k := range entries {
				if strings.EqualFold(entries[k].Path, part) {
					if found != nil || entries[k].Path != part {
						return nil, gov.ErrDenied
					}
					found = &entries[k]
				}
			}
			if found == nil {
				break
			}
			if i == len(parts)-1 {
				if found.Type != "blob" || (found.Mode != "100644" && found.Mode != "100755") {
					return nil, gov.ErrDenied
				}
				modes[path] = found.Mode
			} else {
				if found.Type != "tree" || found.Mode != "040000" {
					return nil, gov.ErrDenied
				}
				sha = found.SHA
			}
		}
	}
	return modes, nil
}
